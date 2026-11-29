import assert from "node:assert/strict"
import { test } from "node:test"

import { getInitialModifierSelection } from "@/lib/menu/getInitialModifierSelection"
import { validateModifierSelection } from "@/lib/cart/validateModifierSelection"
import { getCartLineUnitPrice } from "@/lib/cart/getCartLineUnitPrice"
import { createTestModifierProduct } from "@/tests/fixtures/createTestModifierProduct"

test("new products start with the first required option and its price", () => {
  const product = createTestModifierProduct()
  product.modifierGroups[0].options[0].priceDeltaTetri = 200
  const modifierOptionIds = getInitialModifierSelection(product.modifierGroups, [])
  assert.deepEqual(modifierOptionIds, [product.modifierGroups[0].options[0].id])
  assert.equal(validateModifierSelection(product.modifierGroups, modifierOptionIds), true)
  assert.equal(
    getCartLineUnitPrice({ product, modifierOptionIds, quantity: 1 }),
    product.priceTetri + 200
  )
})

test("saved combinations take precedence over defaults", () => {
  const { modifierGroups } = createTestModifierProduct()
  const selected = [modifierGroups[0].options[1].id]
  assert.deepEqual(getInitialModifierSelection(modifierGroups, selected), selected)
})

test("a new selection for an item in the cart uses defaults instead of the saved choices", () => {
  const { modifierGroups } = createTestModifierProduct()
  const saved = [modifierGroups[0].options[1].id]
  const selection = getInitialModifierSelection(modifierGroups, saved, true)
  assert.deepEqual(selection, [modifierGroups[0].options[0].id])
  assert.equal(validateModifierSelection(modifierGroups, selection), true)
  assert.deepEqual(getInitialModifierSelection(modifierGroups, saved), saved)
})

test("an included ingredient can be replaced with a no-cost removal independently of extras", () => {
  const product = createTestModifierProduct()
  const [ingredient] = product.modifierGroups
  ingredient.name = "Peppers"
  ingredient.options[0].name = "With peppers"
  ingredient.options[1] = { ...ingredient.options[1], name: "No peppers", priceDeltaTetri: 0 }
  const extras = {
    ...ingredient,
    id: "extras-group",
    name: "Extras",
    minSelections: 0,
    options: [{ ...ingredient.options[0], id: "cheese", name: "Cheese", priceDeltaTetri: 200 }],
  }

  product.modifierGroups.push(extras)
  const withPeppers = getInitialModifierSelection(product.modifierGroups, [])
  const noPeppers = [ingredient.options[1].id]

  assert.deepEqual(withPeppers, [ingredient.options[0].id])
  assert.deepEqual(getInitialModifierSelection(product.modifierGroups, noPeppers), noPeppers)
  assert.equal(validateModifierSelection(product.modifierGroups, [...noPeppers, "cheese"]), true)
  assert.equal(
    getCartLineUnitPrice({ product, modifierOptionIds: [...noPeppers, "cheese"], quantity: 1 }),
    product.priceTetri + 200
  )
})

test("defaults satisfy every required group and leave optional groups empty", () => {
  const [group] = createTestModifierProduct().modifierGroups
  const groups = [
    { ...group, minSelections: 2, maxSelections: 2 },
    { ...group, id: "another-group", options: [{ ...group.options[0], id: "another-option" }] },
    {
      ...group,
      id: "optional-group",
      minSelections: 0,
      options: [{ ...group.options[0], id: "optional" }],
    },
  ]

  const selection = getInitialModifierSelection(groups, [])
  assert.deepEqual(selection, [...group.options.map((option) => option.id), "another-option"])
  assert.equal(validateModifierSelection(groups, selection), true)
})

test("invalid links fall back to defaults without accepting unknown or duplicate options", () => {
  const { modifierGroups } = createTestModifierProduct()
  const first = modifierGroups[0].options[0].id

  for (const invalid of [
    ["unknown"],
    [first, first],
    modifierGroups[0].options.map((option) => option.id),
  ]) {
    assert.deepEqual(getInitialModifierSelection(modifierGroups, invalid), [first])
  }

  assert.deepEqual(getInitialModifierSelection([], []), [])
})
