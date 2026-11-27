import assert from "node:assert/strict"
import { test } from "node:test"
import { getMenuFilters } from "@/lib/menu/getMenuFilters"
test("filters preserve API identifiers and search while ignoring unrelated URL values", () => {
  assert.deepEqual(
    getMenuFilters(
      new URLSearchParams({
        place: "location-id",
        category: "category-id",
        search: "salad",
        product: "another",
      })
    ),
    { place: "location-id", category: "category-id", search: "salad" }
  )
  assert.deepEqual(getMenuFilters(new URLSearchParams()), { place: "", category: "", search: "" })
  assert.equal(getMenuFilters(new URLSearchParams({ search: "a".repeat(101) })).search.length, 100)
})
