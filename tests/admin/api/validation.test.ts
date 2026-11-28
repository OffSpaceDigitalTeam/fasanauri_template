import assert from "node:assert/strict"
import { test } from "node:test"
import {
  itemWriteSchema,
  menuSchema,
  offspaceAdminItemSchema,
} from "@/schemas/admin/api/catalogSchema"
import { mutationSchema } from "@/schemas/admin/api/mutationSchema"
import { loginSchema } from "@/schemas/admin/loginSchema"
import { getItemWriteData } from "@/lib/admin/products/getItemWriteData"
import { getMenuCatalog } from "@/lib/admin/products/getMenuCatalog"
import { getProductIssueField } from "@/lib/admin/products/getProductIssueField"
import { makeMenu, id } from "@/tests/admin/fixtures/catalog"

const data = getItemWriteData(getMenuCatalog(makeMenu().categories, "en").products[0])

test("admin item reads accept nullable and older image responses", () => {
  const item = makeMenu().categories[0].items[0]
  const imageUrl = "https://pub-abc123.r2.dev/dish.webp"
  assert.equal(offspaceAdminItemSchema.parse(item).imageURL, null)
  assert.equal(offspaceAdminItemSchema.parse({ ...item, imageUrl: null }).imageURL, null)
  assert.equal(offspaceAdminItemSchema.parse({ ...item, imageUrl }).imageURL, imageUrl)
  assert.equal(
    offspaceAdminItemSchema.safeParse({ ...item, imageUrl: "/private.webp" }).success,
    false
  )
  assert.equal(itemWriteSchema.safeParse({ ...data, imageUrl }).success, false)
})

test("item payload uses integer minor units and excludes presentation/attachment fields", () => {
  assert.equal(data.priceMinor, 1234)
  assert.equal(itemWriteSchema.safeParse(data).success, true)

  for (const extra of [
    { priceTetri: 1234 },
    { imageURL: "data:image/png;base64,x" },
    { groupIds: [] },
    { restaurantId: id(99) },
  ]) {
    assert.equal(itemWriteSchema.safeParse({ ...data, ...extra }).success, false)
  }

  for (const priceMinor of [-1, 0.1, NaN, Infinity, 2147483648]) {
    assert.equal(itemWriteSchema.safeParse({ ...data, priceMinor }).success, false)
  }

  assert.equal(itemWriteSchema.safeParse({ ...data, priceMinor: 0 }).success, true)
  assert.equal(itemWriteSchema.safeParse({ ...data, priceMinor: 2147483647 }).success, true)
})

test("all translations and explicit nullable descriptions are required for writes", () => {
  assert.equal(
    itemWriteSchema.safeParse({ ...data, translations: { ka: data.translations.ka } }).success,
    false
  )
  assert.equal(
    itemWriteSchema.safeParse({
      ...data,
      translations: { ...data.translations, en: { name: "Dish" } },
    }).success,
    false
  )
  assert.equal(itemWriteSchema.safeParse({ ...data, categoryId: "main" }).success, false)
  const menu = makeMenu()
  delete menu.categories[0].items[0].translations.ru
  assert.equal(menuSchema.safeParse(menu).success, true)
})

test("mutation allowlist rejects deletion, extra identity, arbitrary routes and invalid IDs", () => {
  const valid = { operation: "createItem", menuId: id(2), data }
  assert.equal(mutationSchema.safeParse(valid).success, true)

  for (const extra of [{ restaurantId: id(99) }, { token: "forged" }, { path: "/other" }]) {
    assert.equal(mutationSchema.safeParse({ ...valid, ...extra }).success, false)
  }

  assert.equal(mutationSchema.safeParse({ ...valid, operation: "deleteItem" }).success, false)
  assert.equal(mutationSchema.safeParse({ ...valid, menuId: "../other" }).success, false)
})

test("login validates email and never normalizes the password", () => {
  assert.equal(loginSchema.safeParse({ email: "pasanauri", password: "password" }).success, false)
  const parsed = loginSchema.parse({ email: " staff@example.com ", password: " spaces matter " })
  assert.equal(parsed.email, "staff@example.com")
  assert.equal(parsed.password, " spaces matter ")
})

test("API field errors map to adjacent form fields without accepting arbitrary field names", () => {
  assert.equal(getProductIssueField("data.priceMinor"), "price")
  assert.equal(getProductIssueField("translations.en.name"), "translations.en.name")
  assert.equal(
    getProductIssueField("data.translations.ka.description"),
    "translations.ka.description"
  )
  assert.equal(getProductIssueField("restaurantId"), null)
  assert.equal(getProductIssueField("translations.__proto__.name"), null)
})
