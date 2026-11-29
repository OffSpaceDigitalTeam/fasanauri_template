import assert from "node:assert/strict"
import { test } from "node:test"

import { canApplyPendingProductOrder } from "@/lib/menu/canApplyPendingProductOrder"
import { createTestModifierProduct } from "@/tests/fixtures/createTestModifierProduct"
import { createTestProduct } from "@/tests/fixtures/createTestProduct"

test("an early order click applies at the displayed quantity and price once details confirm a plain item", () => {
  const requested = { product: createTestProduct(), quantity: 3, modifierOptionIds: [] }

  assert.equal(canApplyPendingProductOrder(requested, structuredClone(requested)), true)
  assert.equal(canApplyPendingProductOrder(requested, { ...requested, quantity: 2 }), false)
  assert.equal(
    canApplyPendingProductOrder(requested, {
      ...requested,
      product: createTestProduct({ priceTetri: 1300 }),
    }),
    false
  )
})

test("an early order click waits for review when the item has modifier choices", () => {
  const requested = { product: createTestProduct(), quantity: 3, modifierOptionIds: [] }

  assert.equal(
    canApplyPendingProductOrder(requested, { ...requested, product: createTestModifierProduct() }),
    false
  )
})

test("an early order click applies when details contain only groups with no selectable options", () => {
  const requested = { product: createTestProduct(), quantity: 3, modifierOptionIds: [] }
  const [group] = createTestModifierProduct().modifierGroups

  for (const hiddenGroup of [
    { ...group, minSelections: 0, options: [] },
    { ...group, minSelections: 0, maxSelections: 0 },
  ]) {
    const product = createTestProduct({ modifierGroups: [hiddenGroup] })
    assert.equal(canApplyPendingProductOrder(requested, { ...requested, product }), true)
  }
})
