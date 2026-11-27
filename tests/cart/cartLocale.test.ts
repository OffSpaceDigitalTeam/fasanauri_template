import assert from "node:assert/strict"
import { test } from "node:test"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { getMockId } from "@/api/mock/catalog/getMockId"
import { createCartStore } from "@/lib/cart/createCartStore"
import { localizeCartLines } from "@/lib/cart/localizeCartLines"
import type { ICartLine } from "@/types/cart"
import type { IProduct } from "@/types/menu/menu"

const locationId = getMockId("location/dolidze")
const english = getMockMenu(locationId, "en")
const item = english.categories
  .flatMap((category) => category.items)
  .find((product) => product.modifierGroups.length > 0)!

const product: IProduct = {
  ...item,
  priceTetri: item.priceMinor,
  locale: "en",
  locationId,
  categoryId: english.categories.find((category) =>
    category.items.some((candidate) => candidate.id === item.id)
  )!.id,
  imageURL: "/images/placeholder_food.webp",
}

const line: ICartLine = {
  product,
  quantity: 2,
  modifierOptionIds: [product.modifierGroups[0].options[0].id],
}

test("cart translations refresh for Georgian and Russian without changing prices, quantities or selected options", () => {
  for (const locale of ["ka", "ru"] as const) {
    const menu = getMockMenu(locationId, locale)
    const translated = menu.categories
      .flatMap((category) => category.items)
      .find((candidate) => candidate.id === item.id)!

    translated.priceMinor += 100
    translated.modifierGroups[0].options[0].priceDeltaTetri += 100
    const localized = localizeCartLines([line], menu)[0]
    assert.equal(localized.product.name, translated.name)
    assert.equal(localized.product.description, translated.description)
    assert.equal(localized.product.modifierGroups[0].name, translated.modifierGroups[0].name)
    assert.equal(
      localized.product.modifierGroups[0].options[0].name,
      translated.modifierGroups[0].options[0].name
    )
    assert.equal(localized.product.priceTetri, line.product.priceTetri)
    assert.equal(
      localized.product.modifierGroups[0].options[0].priceDeltaTetri,
      line.product.modifierGroups[0].options[0].priceDeltaTetri
    )
    assert.equal(localized.quantity, 2)
    assert.deepEqual(localized.modifierOptionIds, line.modifierOptionIds)
    assert.equal(line.product.locale, "en")
  }
})

test("localization applies to current edits and historical text while preserving submitted prices and notes", () => {
  let saved = "[]"
  const store = createCartStore(() => ({
    getItem: () => saved,
    setItem: (_key, value) => {
      saved = value
    },
  }))

  store.getState().hydrate()
  store.getState().addItem(line)
  store.getState().submitDemoOrder("Keep this note")
  const snapshot = store.getState().pendingOrders[0]
  store.getState().addItem(line)
  store.getState().setQuantity(product.id, line.modifierOptionIds, 7)
  store.getState().localizeMenu(getMockMenu(locationId, "ru"))
  assert.equal(store.getState().lines[0].quantity, 7)
  assert.equal(store.getState().lines[0].product.locale, "ru")
  assert.equal(JSON.parse(saved)[0].product.locale, "ru")
  const localizedOrder = store.getState().pendingOrders[0]
  assert.equal(localizedOrder.lines[0].product.locale, "ru")
  assert.equal(localizedOrder.lines[0].quantity, snapshot.lines[0].quantity)
  assert.equal(localizedOrder.totalMinor, snapshot.totalMinor)
  assert.equal(localizedOrder.note, snapshot.note)
})

test("missing products and foreign locations retain their saved snapshots", () => {
  const menu = getMockMenu(locationId, "ru")
  menu.categories = []
  const lines = [line]
  assert.equal(localizeCartLines(lines, menu), lines)
  assert.equal(localizeCartLines(lines, getMockMenu(getMockId("location/leonidze"), "ru")), lines)
})
