import assert from "node:assert/strict"
import { test } from "node:test"
import { haveCartPricesChanged } from "@/lib/cart/haveCartPricesChanged"
import { getCartTotal } from "@/lib/cart/getCartTotal"
import { createTestProduct } from "@/tests/fixtures/createTestProduct"
import { createTestModifierProduct } from "@/tests/fixtures/createTestModifierProduct"

test("offsetting item price changes require review even when the food total is unchanged", () => {
  const before = [
    { product: createTestProduct({ priceTetri: 1000 }), quantity: 1, modifierOptionIds: [] },
    {
      product: createTestProduct({ id: "00000000-0000-4000-8000-000000000009", priceTetri: 1000 }),
      quantity: 1,
      modifierOptionIds: [],
    },
  ]

  const after = before.map((line, index) => ({
    ...line,
    product: { ...line.product, priceTetri: index === 0 ? 1200 : 800 },
  }))

  assert.equal(getCartTotal(before), getCartTotal(after))
  assert.equal(haveCartPricesChanged(before, after), true)
})

test("an item and its selected modifier cannot offset price changes within one line", () => {
  const product = createTestModifierProduct()
  const before = [
    { product, quantity: 2, modifierOptionIds: [product.modifierGroups[0].options[1].id] },
  ]

  const updated = structuredClone(before)
  updated[0].product.priceTetri += 100
  updated[0].product.modifierGroups[0].options[1].priceDeltaTetri -= 100
  assert.equal(getCartTotal(before), getCartTotal(updated))
  assert.equal(haveCartPricesChanged(before, updated), true)
})

test("translations, line order and unselected option prices do not require price review", () => {
  const product = createTestModifierProduct()
  const before = [
    { product, quantity: 2, modifierOptionIds: [product.modifierGroups[0].options[0].id] },
  ]

  const updated = structuredClone(before)
  updated[0].product.name = "Translated dish"
  updated[0].product.modifierGroups[0].options.reverse()
  updated[0].product.modifierGroups[0].options[0].priceDeltaTetri += 100
  assert.equal(haveCartPricesChanged(before, updated), false)
})
