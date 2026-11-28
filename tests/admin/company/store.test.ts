import assert from "node:assert/strict"
import { test } from "node:test"
import { createCompanyStore } from "@/lib/admin/company/createCompanyStore"
import { applyAvailabilityOverride } from "@/lib/admin/company/applyAvailabilityOverride"
import { previewMenuCatalog } from "@/lib/admin/company/previewMenuCatalog"
import { ApiError } from "@/api/admin/apiError"
import { makeMenu, makeCompany, makeLocation, id } from "@/tests/admin/fixtures/catalog"
import type { TAdminItemPage, TCatalogResponse } from "@/types/admin/api/backend"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"

const response = (): TCatalogResponse => ({
  menu: makeMenu(),
  menus: [{ id: id(2), internalName: "Menu", active: true }],
  locations: [makeLocation()],
  pagination: { limit: ADMIN_ITEM_BATCH_SIZE, offset: 0, hasMore: false },
})

const command = { operation: "visibility" as const, menuId: id(2), itemId: id(4), visible: true }

test("stores start empty, remain isolated and load only their own menus", async () => {
  let calls = 0
  const first = createCompanyStore(makeCompany(), async () => {
    calls++

    return response()
  })

  const second = createCompanyStore(makeCompany(), async () => response())
  assert.deepEqual(first.getState().catalogs, {})
  await first.getState().loadMenu(id(99))
  assert.equal(calls, 0)
  await first.getState().loadMenu(id(2))
  assert.equal(calls, 1)
  assert.ok(first.getState().catalogs[id(2)])
  assert.deepEqual(second.getState().catalogs, {})
})

test("a rejected save rolls back the visible preview and preserves the server snapshot", async () => {
  let rejectWrite: (error: ApiError) => void = () => {}

  const store = createCompanyStore(makeCompany(), async (_id, mutation) => {
    if (mutation) {
      return new Promise((_resolve, reject) => {
        rejectWrite = reject
      })
    }

    return response()
  })

  await store.getState().loadMenu(id(2))
  const write = store.getState().mutate(command)
  const { catalogs, pendingMutation } = store.getState()
  const menu = catalogs[id(2)]
  assert.equal(menu.categories[0].items[0].visible, false)
  assert.equal(previewMenuCatalog(menu, pendingMutation).categories[0].items[0].visible, true)
  rejectWrite(new ApiError(409, "apiConflict"))
  assert.equal(await write, null)
  assert.equal(store.getState().pendingMutation, null)
  assert.equal(store.getState().catalogs[id(2)], menu)
  assert.equal(store.getState().errors[id(2)]?.code, "apiConflict")
  assert.equal(store.getState().pending, false)
})

test("location writes preview independently and reconcile with the scoped backend response", async () => {
  const change = {
    operation: "availability" as const,
    menuId: id(2),
    locationId: id(5),
    itemId: id(4),
    available: true,
  }

  const confirmed = { menuId: id(2), locationId: id(5), itemId: id(4), available: true }
  const store = createCompanyStore(
    { ...makeCompany(), role: "staff" },
    async (_menuId, mutation) => (mutation ? confirmed : response())
  )

  await store.getState().loadMenu(id(2))
  const write = store.getState().mutate(change)
  const { locationsByMenu, pendingMutation } = store.getState()
  const locations = locationsByMenu[id(2)]
  assert.deepEqual(locations[0].itemAvailabilityOverrides, [])
  assert.equal(pendingMutation?.operation, "availability")
  assert.deepEqual(applyAvailabilityOverride(locations, change)[0].itemAvailabilityOverrides, [
    { itemId: id(4), available: true },
  ])
  assert.deepEqual(await write, confirmed)
  assert.deepEqual(store.getState().locationsByMenu[id(2)][0].itemAvailabilityOverrides, [
    { itemId: id(4), available: true },
  ])
  assert.equal(store.getState().catalogs[id(2)].categories[0].items[0].available, false)
  assert.equal(store.getState().pendingMutation, null)
})

test("loads the next backend item page only on demand and retains loaded rows on write", async () => {
  const offsets: number[] = []
  const existingItem = makeMenu().categories[0].items[0]
  const nextItem = { ...existingItem, id: id(10) }
  const store = createCompanyStore(
    makeCompany(),
    async (_menuId, mutation, offset = 0) => {
      const result = response()
      result.pagination = { ...result.pagination, offset, hasMore: !mutation }

      if (mutation) {
        assert.equal(offset, ADMIN_ITEM_BATCH_SIZE)
        result.menu.categories[0].items.push({ ...nextItem, visible: true })
      }

      return result
    },
    async (_menuId, offset) => {
      offsets.push(offset)

      return {
        items: [nextItem],
        pagination: { limit: ADMIN_ITEM_BATCH_SIZE, offset, hasMore: false },
      }
    }
  )

  await store.getState().loadMenu(id(2))
  assert.deepEqual(offsets, [])
  await store.getState().loadMenu(id(2), true)
  await store.getState().loadMenu(id(2), true)
  assert.deepEqual(offsets, [ADMIN_ITEM_BATCH_SIZE])
  assert.equal(store.getState().catalogs[id(2)].categories[0].items.length, 2)
  assert.ok(await store.getState().mutate({ ...command, itemId: nextItem.id }))
  assert.equal(store.getState().catalogs[id(2)].categories[0].items[1].visible, true)
})

test("success uses the reloaded server state and authorization failures clear private data", async () => {
  let forbidden = false
  const store = createCompanyStore(makeCompany(), async (_id, mutation) => {
    if (forbidden) {
      throw new ApiError(403, "apiForbidden")
    }

    const result = response()

    if (mutation) {
      result.menu.categories[0].items[0].visible = true
    }

    return result
  })

  await store.getState().loadMenu(id(2))
  assert.ok(await store.getState().mutate(command))
  assert.equal(store.getState().catalogs[id(2)].categories[0].items[0].visible, true)
  forbidden = true
  await store.getState().loadMenu(id(2))
  assert.deepEqual(store.getState().catalogs, {})
  assert.deepEqual(store.getState().locationsByMenu, {})
})

test("canceling an append permits an immediate edit and ignores a late page", async () => {
  const menuId = id(2)
  const writes: string[] = []
  let requestedSignal: AbortSignal | undefined
  let finishPage: ((page: TAdminItemPage) => void) | undefined
  const store = createCompanyStore(
    makeCompany(),
    async (_menuId, mutation) => {
      if (mutation) {
        writes.push(mutation.operation)
      }

      const result = response()
      result.pagination.hasMore = true

      return result
    },
    (_menuId, _offset, signal) => {
      requestedSignal = signal

      return new Promise((resolve) => {
        finishPage = resolve
      })
    }
  )

  await store.getState().loadMenu(menuId)
  const append = store.getState().loadMenu(menuId, true)
  store.getState().cancelAppend(menuId)
  assert.equal(requestedSignal?.aborted, true)
  assert.ok(await store.getState().mutate(command))
  finishPage?.({
    items: [],
    pagination: { limit: ADMIN_ITEM_BATCH_SIZE, offset: ADMIN_ITEM_BATCH_SIZE, hasMore: false },
  })
  await append
  assert.deepEqual(writes, ["visibility"])
  assert.equal(store.getState().pagination[menuId]?.offset, 0)
})

test("uncertain saves require an authoritative reload before another mutation", async () => {
  let calls = 0
  const store = createCompanyStore(makeCompany(), async (_id, mutation) => {
    calls++

    if (mutation) {
      throw new ApiError(503, "apiMutationUncertain")
    }

    return response()
  })

  assert.equal(await store.getState().mutate(command), null)
  assert.equal(await store.getState().mutate(command), null)
  assert.equal(calls, 1)
  await store.getState().loadMenu(id(2))
  assert.equal(await store.getState().mutate(command), null)
  assert.equal(calls, 3)
})

test("mutations wait for reads and overlapping writes cannot race", async () => {
  let finishRead: ((value: TCatalogResponse) => void) | undefined
  let finishWrite: ((value: TCatalogResponse) => void) | undefined
  const store = createCompanyStore(
    makeCompany(),
    (_id, mutation) =>
      new Promise((resolve) => {
        if (mutation) {
          finishWrite = resolve
        } else {
          finishRead = resolve
        }
      })
  )

  const read = store.getState().loadMenu(id(2))
  assert.equal(await store.getState().mutate(command), null)
  finishRead!(response())
  await read
  const write = store.getState().mutate(command)
  assert.equal(await store.getState().mutate(command), null)
  const changed = response()
  changed.menu.categories[0].items[0].visible = true
  finishWrite!(changed)
  await write
  assert.equal(store.getState().catalogs[id(2)].categories[0].items[0].visible, true)
})

test("a failed reload does not unlock an uncertain mutation", async () => {
  let writes = 0
  const store = createCompanyStore(makeCompany(), async (_id, mutation) => {
    if (mutation) {
      writes++
      throw new ApiError(503, "apiMutationUncertain")
    }

    throw new ApiError(503, "apiUnavailable")
  })

  await store.getState().mutate(command)
  await store.getState().loadMenu(id(2))
  assert.equal(await store.getState().mutate(command), null)
  assert.equal(writes, 1)
  assert.equal(store.getState().errors[id(2)]?.code, "apiMutationUncertain")
})

test("late private reads cannot repopulate the store after an authorization failure", async () => {
  let finishRead: ((value: TCatalogResponse) => void) | undefined
  const company = makeCompany()
  company.menus.push({ ...company.menus[0], id: id(8) })
  const store = createCompanyStore(company, (menuId) => {
    if (menuId === id(8)) {
      return Promise.reject(new ApiError(403, "apiForbidden"))
    }

    return new Promise((resolve) => {
      finishRead = resolve
    })
  })

  const read = store.getState().loadMenu(id(2))
  await store.getState().loadMenu(id(8))
  finishRead!(response())
  await read
  assert.deepEqual(store.getState().catalogs, {})
})
