import assert from "node:assert/strict"
import { test } from "node:test"
import { getMockLocations } from "@/api/mock/catalog/getMockLocations"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { getMockId } from "@/api/mock/catalog/getMockId"
import { LOCALES } from "@/constants"
test("shared menus resolve by location with locale text and location availability overrides", () => {
  const locations = getMockLocations()

  for (const locale of LOCALES) {
    const first = getMockMenu(locations[0].id, locale)
    const second = getMockMenu(locations[1].id, locale)
    assert.equal(first.menuId, second.menuId)
    assert.equal(first.locale, locale)
    assert.equal(second.locationId, locations[1].id)
    assert.ok(
      first.categories
        .flatMap((category) => category.items)
        .some((item) => item.id === getMockId("item/salad"))
    )
    assert.ok(
      !second.categories
        .flatMap((category) => category.items)
        .some((item) => item.id === getMockId("item/salad"))
    )
  }

  assert.throws(() => getMockMenu("unknown"))
})
