import assert from "node:assert/strict"
import { test } from "node:test"
import { groupMenuProducts } from "@/lib/menu/groupMenuProducts"
import { createTestProduct } from "@/tests/fixtures/createTestProduct"
test("grouping preserves published category order and omits empty groups", () => {
  const first = createTestProduct({ categoryId: "first" })
  const second = createTestProduct({ id: "second", categoryId: "second" })
  const categories = ["second", "empty", "first"].map((id) => ({
    id,
    name: id,
    imageURL: "/images/sample.webp",
  }))

  const groups = groupMenuProducts([first, second], categories)
  assert.deepEqual(
    groups.map((group) => group.category.id),
    ["second", "first"]
  )
  assert.deepEqual(
    groups.flatMap((group) => group.products),
    [second, first]
  )
})
