import assert from "node:assert/strict"
import { test } from "node:test"

import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { getMockLocations } from "@/api/mock/catalog/getMockLocations"
import { getMockId } from "@/api/mock/catalog/getMockId"
import { getPlace } from "@/api/adapters/getPlace"
import { locationSchema } from "@/schemas/api/locationSchema"
import { locationMenuSchema } from "@/schemas/api/locationMenuSchema"

test("location coordinates are validated as numeric strings before conversion and SQL seconds are accepted", () => {
  const location = getMockLocations()[0]
  assert.equal(typeof location.latitude, "string")
  const parsed = locationSchema.parse({
    ...location,
    hours: [{ weekday: 0, opensAt: "10:00:00", closesAt: "22:00:00" }],
  })

  assert.equal(getPlace(parsed).latitude, Number(location.latitude))

  for (const latitude of ["", "NaN", "100", "Infinity"]) {
    assert.equal(locationSchema.safeParse({ ...location, latitude }).success, false)
  }
})

test("menus support nullable descriptions and image keys without inventing image URLs", () => {
  const menu = getMockMenu(getMockId("location/dolidze"), "ru")
  menu.categories[0].items[0].description = null
  menu.categories[0].items[0].imageKey = "restaurant/menu/dish.webp"
  const parsed = locationMenuSchema.parse(menu)
  assert.equal(parsed.categories[0].items[0].description, null)
  assert.equal(parsed.categories[0].items[0].imageKey, "restaurant/menu/dish.webp")
})
