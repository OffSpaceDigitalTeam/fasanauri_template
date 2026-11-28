import assert from "node:assert/strict"
import { test } from "node:test"

import { ApiError } from "@/api/admin/apiError"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { createCompanyStore } from "@/lib/admin/company/createCompanyStore"
import { previewMenuCatalog } from "@/lib/admin/company/previewMenuCatalog"
import { id, makeCompany, makeLocation, makeMenu } from "@/tests/admin/fixtures/catalog"
import type { TCatalogRequestResult, TCatalogResponse } from "@/types/admin/api/backend"

const menuId = id(2)
const itemId = id(4)
const locationIds = [id(5), id(9)]

const snapshot = (price = 1234): TCatalogResponse => {
  const menu = makeMenu()
  menu.categories[0].items[0].priceMinor = price

  return {
    menu,
    menus: [{ id: menuId, internalName: "Menu", active: true }],
    locations: [makeLocation(), { ...makeLocation(), id: id(9) }],
    pagination: { limit: ADMIN_ITEM_BATCH_SIZE, offset: 0, hasMore: false },
  }
}

test("new availability intent supersedes queued changes while the accepted write settles", async () => {
  const writes: boolean[] = []
  const first = Promise.withResolvers<TCatalogRequestResult>()
  const final = Promise.withResolvers<TCatalogRequestResult>()
  const finalStarted = Promise.withResolvers<void>()
  const store = createCompanyStore(makeCompany(), async (_menuId, command) => {
    if (command?.operation !== "menuAvailability") {
      return snapshot()
    }

    writes.push(command.available)

    if (writes.length === 1) {
      return first.promise
    }

    finalStarted.resolve()

    return final.promise
  })

  await store.getState().loadMenu(menuId)
  const change = { operation: "menuAvailability" as const, menuId, itemId, available: false }
  const firstWrite = store.getState().mutate(change)
  const queuedWrite = store.getState().mutate({ ...change, available: true })
  const replacedWrite = store.getState().mutate({ ...change })
  const latest = { ...change, available: true }
  const latestWrite = store.getState().mutate(latest)

  assert.equal(store.getState().pendingMutation, latest)
  assert.deepEqual(writes, [false])
  assert.equal(await firstWrite, null)
  assert.equal(await queuedWrite, null)
  assert.equal(await replacedWrite, null)

  first.resolve({ menuId, itemId, available: false, locationIds })
  await finalStarted.promise
  assert.deepEqual(writes, [false, true])
  assert.equal(store.getState().pendingMutation, latest)
  final.resolve({ menuId, itemId, available: true, locationIds })
  assert.ok(await latestWrite)
  assert.equal(store.getState().pending, false)
  assert.deepEqual(
    store
      .getState()
      .locationsByMenu[menuId].map(({ itemAvailabilityOverrides }) => itemAvailabilityOverrides),
    [[{ itemId, available: true }], [{ itemId, available: true }]]
  )
})

test("a replacement product save previews immediately and rolls back to the last confirmed values", async () => {
  const first = Promise.withResolvers<TCatalogRequestResult>()
  const second = Promise.withResolvers<TCatalogRequestResult>()
  const secondStarted = Promise.withResolvers<void>()
  const writes: number[] = []
  const store = createCompanyStore(makeCompany(), async (_menuId, command) => {
    if (command?.operation !== "updateItem") {
      return snapshot()
    }

    writes.push(command.data.priceMinor)

    if (writes.length === 1) {
      return first.promise
    }

    secondStarted.resolve()

    return second.promise
  })

  await store.getState().loadMenu(menuId)
  const item = makeMenu().categories[0].items[0]
  const { categoryId, imageKey, sortOrder, available, visible } = item
  const data = {
    categoryId,
    imageKey,
    sortOrder,
    available,
    visible,
    translations: {
      ka: { name: "Dish", description: null },
      en: { name: "Dish", description: null },
      ru: { name: "Dish", description: null },
    },
    priceMinor: 2000,
  }

  const command = { operation: "updateItem" as const, menuId, itemId, data }
  const firstSave = store.getState().mutate(command)
  const latest = { ...command, data: { ...data, priceMinor: 2500 } }
  const secondSave = store.getState().mutate(latest)
  const { catalogs, pendingMutation } = store.getState()

  assert.equal(
    previewMenuCatalog(catalogs[menuId], pendingMutation).categories[0].items[0].priceMinor,
    2500
  )
  assert.equal(await firstSave, null)
  first.resolve(snapshot(2000))
  await secondStarted.promise

  assert.equal(store.getState().pendingMutation, latest)
  assert.deepEqual(writes, [2000, 2500])
  second.reject(new ApiError(409, "apiConflict"))
  assert.equal(await secondSave, null)
  assert.equal(store.getState().catalogs[menuId].categories[0].items[0].priceMinor, 2000)
  assert.equal(store.getState().errors[menuId]?.code, "apiConflict")
})

test("a queued replacement waits for a reload when the previous write cannot be confirmed", async () => {
  const first = Promise.withResolvers<TCatalogRequestResult>()
  let writes = 0
  const store = createCompanyStore(makeCompany(), () => {
    writes++

    return first.promise
  })

  const command = { operation: "menuAvailability" as const, menuId, itemId, available: false }
  const previous = store.getState().mutate(command)
  const next = store.getState().mutate({ ...command, available: true })
  assert.equal(await previous, null)
  first.reject(new ApiError(503, "apiMutationUncertain"))
  assert.equal(await next, null)
  assert.equal(writes, 1)
  assert.equal(store.getState().errors[menuId]?.code, "apiMutationUncertain")
  assert.equal(store.getState().pending, false)
})
