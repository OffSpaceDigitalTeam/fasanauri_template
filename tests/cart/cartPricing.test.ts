import assert from "node:assert/strict"
import { test } from "node:test"
import { getCartTotal } from "@/lib/cart/getCartTotal"
import { setCartLineQuantity } from "@/lib/cart/setCartLineQuantity"
import { formatPrice } from "@/lib/formatPrice"
import { createTestModifierProduct } from "@/tests/fixtures/createTestModifierProduct"
test("totals include modifier deltas per unit and separate each combination", () => {
  const product = createTestModifierProduct()
  const [regular, large] = product.modifierGroups[0].options.map((option) => option.id)
  const lines = [
    { product, modifierOptionIds: [regular], quantity: 2 },
    { product, modifierOptionIds: [large], quantity: 3 },
  ]

  assert.equal(getCartTotal(lines), 6900)
  assert.equal(getCartTotal(setCartLineQuantity(lines, product.id, [large], 0)), 2400)
  assert.equal(getCartTotal([]), 0)
})
test("all locales format tetri as GEL with two decimal places", () => {
  for (const locale of ["en", "ka", "ru"] as const) {
    assert.match(formatPrice(2499, locale), /24[.,]99/)
    assert.match(formatPrice(2499, locale), /\u20be/)
  }
})
