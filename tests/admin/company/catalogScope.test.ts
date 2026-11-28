import assert from "node:assert/strict"
import { test } from "node:test"

import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { createCompanyStore } from "@/lib/admin/company/createCompanyStore"
import { resolveCompanyScope } from "@/lib/admin/company/resolveCompanyScope"
import { id, makeCompany, makeLocation, makeMenu } from "@/tests/admin/fixtures/catalog"
import type { TBackendLocation, TCatalogResponse } from "@/types/admin/api/backend"

const firstMenu = id(2)
const secondMenu = id(8)
const menus = [firstMenu, secondMenu].map((id) => ({ id, internalName: "Menu", active: true }))
const firstLocation = makeLocation()
const secondLocation = { ...makeLocation(), id: id(9), menuId: secondMenu }
const override = { itemId: id(4), available: true }

const response = (menuId: string, locations: TBackendLocation[]): TCatalogResponse => ({
  menu: { ...makeMenu(), id: menuId },
  menus,
  locations,
  pagination: { limit: ADMIN_ITEM_BATCH_SIZE, offset: 0, hasMore: false },
})

test("a late menu read preserves another menu's location availability", async () => {
  const company = makeCompany()
  company.menus.push({ ...company.menus[0], id: secondMenu })
  const previous = Promise.withResolvers<TCatalogResponse>()
  const current = response(secondMenu, [
    firstLocation,
    { ...secondLocation, itemAvailabilityOverrides: [override] },
  ])

  const store = createCompanyStore(company, (menuId) =>
    menuId === firstMenu ? previous.promise : Promise.resolve(current)
  )

  const pending = store.getState().loadMenu(firstMenu)
  await store.getState().loadMenu(secondMenu)
  previous.resolve(response(firstMenu, [firstLocation, secondLocation]))
  await pending

  assert.deepEqual(store.getState().locationsByMenu[secondMenu], current.locations.slice(1))
  assert.deepEqual(store.getState().locationsByMenu[firstMenu], [firstLocation])
})

test("catalog reload switches a reassigned location to its current menu", async () => {
  const company = makeCompany()
  const previous = Promise.withResolvers<TCatalogResponse>()
  let reload = false
  const store = createCompanyStore(company, (menuId) => {
    if (!reload) {
      return previous.promise
    }

    return Promise.resolve(response(menuId, [{ ...firstLocation, menuId: secondMenu }]))
  })

  const original = store.getState().loadMenu(firstMenu)
  previous.resolve(response(firstMenu, [firstLocation]))
  await original
  assert.equal(resolveCompanyScope(store.getState().company, firstLocation.id).menu?.id, firstMenu)

  reload = true
  await store.getState().loadMenu(firstMenu)
  const { menu } = resolveCompanyScope(store.getState().company, firstLocation.id)
  assert.equal(menu?.id, secondMenu)

  await store.getState().loadMenu(secondMenu)
  assert.equal(store.getState().catalogs[secondMenu].id, secondMenu)
  assert.deepEqual(store.getState().locationsByMenu[firstMenu], [])
})
