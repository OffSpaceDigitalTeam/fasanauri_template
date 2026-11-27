import assert from "node:assert/strict"
import { test } from "node:test"
import { filterProducts } from "@/lib/menu/filterProducts"
import { createTestProduct } from "@/tests/fixtures/createTestProduct"
test("filtering combines location and dynamic category IDs and counts the resulting categories", () => {
  const first = createTestProduct({ name: "Khachapuri", categoryId: "bakery" })
  const second = createTestProduct({ id: "second", name: "Salad", categoryId: "salads" })
  const other = createTestProduct({ id: "other", locationId: "another-location" })
  const filters = { category: "", place: first.locationId }
  assert.deepEqual(filterProducts([first, second, other], filters), {
    products: [first, second],
    total: 2,
    categoryCounts: { bakery: 1, salads: 1 },
  })
  assert.deepEqual(filterProducts([first, second], { ...filters, category: "salads" }).products, [
    second,
  ])
  assert.equal(filterProducts([first, second], { ...filters, category: "unknown" }).total, 0)
})
