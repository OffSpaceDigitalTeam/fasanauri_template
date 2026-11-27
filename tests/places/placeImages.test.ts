import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { test } from "node:test"

import { getMockLocations } from "@/api/mock/catalog/getMockLocations"
import { getPlace } from "@/api/adapters/getPlace"
import { getPlaceGallery } from "@/api/mock/places/getPlaceGallery"
import { getMockId } from "@/api/mock/catalog/getMockId"

test("every branch placeholder resolves to a published WebP image", async () => {
  for (const imageURL of new Set(
    getMockLocations()
      .map(getPlace)
      .map((place) => place.imageURL)
  )) {
    const image = await readFile(resolve("public", imageURL.slice(1)))
    assert.equal(image.toString("ascii", 0, 4), "RIFF")
    assert.equal(image.toString("ascii", 8, 12), "WEBP")
    assert.ok(image.length > 12)
  }
})

test("Leonidze has a single image and other locations have distinct slides using the shared image", async () => {
  for (const place of getMockLocations().map(getPlace)) {
    const images = await getPlaceGallery(place)
    assert.equal(images.length, place.id === getMockId("location/leonidze") ? 1 : 4)
    assert.equal(new Set(images.map((image) => image.id)).size, images.length)
    assert.ok(images.every((image) => image.imageURL === place.imageURL))
  }
})
