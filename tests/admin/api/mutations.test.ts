import assert from "node:assert/strict"
import { test } from "node:test"
import { prepareMutation } from "@/api/server/admin/prepareMutation"
import { ApiError } from "@/api/admin/apiError"
import { getItemWriteData } from "@/lib/admin/products/getItemWriteData"
import { getMenuCatalog } from "@/lib/admin/products/getMenuCatalog"
import { getEffectiveAvailability } from "@/lib/admin/products/getEffectiveAvailability"
import { makeMenu, makeLocation, id } from "@/tests/admin/fixtures/catalog"

test("visibility writes a complete fresh item body, preserves metadata, and never deletes", () => {
  const menu = makeMenu()
  const mutation = prepareMutation(
    { operation: "visibility", menuId: menu.id, itemId: id(4), visible: true },
    menu,
    []
  )

  assert.equal(mutation.method, "PUT")
  assert.equal(mutation.path, `/menus/${menu.id}/items/${id(4)}`)
  assert.deepEqual(mutation.body, {
    categoryId: id(3),
    priceMinor: 1234,
    imageKey: "owned/image.webp",
    sortOrder: 7,
    available: false,
    visible: true,
    translations: menu.categories[0].items[0].translations,
  })
  assert.deepEqual(menu.categories[0].items[0].groupIds, [id(6)])
  delete menu.categories[0].items[0].translations.en
  assert.throws(
    () =>
      prepareMutation(
        { operation: "visibility", menuId: menu.id, itemId: id(4), visible: true },
        menu,
        []
      ),
    (error: unknown) => error instanceof ApiError && error.code === "completeTranslations"
  )
})

test("foreign menus, items, locations and menu assignments are rejected before mutation", () => {
  const menu = makeMenu()
  const command = {
    operation: "availability" as const,
    menuId: menu.id,
    itemId: id(4),
    locationId: id(5),
    available: true,
  }

  assert.throws(() => prepareMutation({ ...command, menuId: id(99) }, menu, [makeLocation()]))
  assert.throws(() => prepareMutation({ ...command, itemId: id(99) }, menu, [makeLocation()]))
  assert.throws(() => prepareMutation({ ...command, locationId: id(99) }, menu, [makeLocation()]))
  assert.throws(() => prepareMutation(command, menu, [{ ...makeLocation(), menuId: id(99) }]))
  assert.deepEqual(prepareMutation(command, menu, [makeLocation()]).body, { available: true })
})

test("item writes reject foreign categories and arbitrary image keys but allow preserving/clearing", () => {
  const menu = makeMenu()
  const data = getItemWriteData(getMenuCatalog(menu.categories, "en").products[0])
  const command = { operation: "updateItem" as const, menuId: menu.id, itemId: id(4), data }
  assert.throws(() =>
    prepareMutation({ ...command, data: { ...data, categoryId: id(99) } }, menu, [])
  )
  assert.throws(() =>
    prepareMutation({ ...command, data: { ...data, imageKey: "other/secret.webp" } }, menu, [])
  )
  assert.doesNotThrow(() => prepareMutation(command, menu, []))
  assert.doesNotThrow(() =>
    prepareMutation({ ...command, data: { ...data, imageKey: null } }, menu, [])
  )
  assert.throws(() => prepareMutation({ operation: "createItem", menuId: menu.id, data }, menu, []))
  assert.doesNotThrow(() =>
    prepareMutation(
      { operation: "createItem", menuId: menu.id, data: { ...data, imageKey: null } },
      menu,
      []
    )
  )
})

test("category updates cannot target categories outside the loaded menu", () => {
  const menu = makeMenu()
  const data = { sortOrder: 0, visible: true, translations: { ka: "A", en: "A", ru: "A" } }
  assert.throws(() =>
    prepareMutation(
      { operation: "updateCategory", menuId: menu.id, categoryId: id(99), data },
      menu,
      []
    )
  )
})

test("location overrides take precedence in both directions without changing the base item", () => {
  const location = makeLocation()
  assert.equal(getEffectiveAvailability(id(4), false, location), false)
  location.itemAvailabilityOverrides = [{ itemId: id(4), available: true }]
  assert.equal(getEffectiveAvailability(id(4), false, location), true)
  location.itemAvailabilityOverrides[0].available = false
  assert.equal(getEffectiveAvailability(id(4), true, location), false)
  assert.equal(getEffectiveAvailability(id(99), true, location), true)
})
