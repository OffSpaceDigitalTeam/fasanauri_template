import assert from "node:assert/strict"
import { test } from "node:test"

import { getLocationMenuItem } from "@/api/client/getLocationMenuItem"
import { getCachedMenuItem, loadMenuItem } from "@/api/client/menuItemCache"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { getMockId } from "@/api/mock/catalog/getMockId"

test("details request a single item by branch and locale and require its modifier data", async (context) => {
  const original = globalThis.fetch
  context.after(() => {
    globalThis.fetch = original
  })
  const locationId = getMockId("location/dolidze")
  const menu = getMockMenu(locationId, "en")
  const category = menu.categories.find(({ items }) =>
    items.some((item) => item.modifierGroups.length)
  )!

  const product = {
    ...category.items.find((item) => item.modifierGroups.length)!,
    categoryId: category.id,
  }

  globalThis.fetch = async (input, options): Promise<Response> => {
    assert.equal(input, `/api/locations/${locationId}/menu/items/${product.id}?locale=en`)
    assert.equal(options?.cache, "no-store")

    return Response.json(product)
  }

  assert.deepEqual(await getLocationMenuItem(locationId, product.id, "en"), product)
  globalThis.fetch = async (): Promise<Response> =>
    Response.json({ ...product, modifierGroups: undefined })
  await assert.rejects(getLocationMenuItem(locationId, product.id, "en"))
  globalThis.fetch = async (): Promise<Response> => Response.json({ ...product, id: category.id })
  await assert.rejects(getLocationMenuItem(locationId, product.id, "en"), /scope mismatch/)
})

test("full product details are shared while loading and reused within their branch and locale", async (context) => {
  const original = globalThis.fetch
  context.after(() => {
    globalThis.fetch = original
  })
  const locationId = getMockId("location/dolidze")
  const menu = getMockMenu(locationId, "en")
  const category = menu.categories[0]
  const product = { ...category.items[0], categoryId: category.id }
  let requests = 0
  globalThis.fetch = async (): Promise<Response> => {
    requests++

    return Response.json(product)
  }

  const [first, second] = await Promise.all([
    loadMenuItem(locationId, product.id, "en"),
    loadMenuItem(locationId, product.id, "en"),
  ])

  assert.equal(first, second)
  const later = Date.now() + 120_000
  context.mock.method(Date, "now", () => later)
  assert.equal(getCachedMenuItem(locationId, product.id, "en"), first)
  assert.equal(await loadMenuItem(locationId, product.id, "en"), first)
  assert.equal(requests, 1)
  assert.equal(getCachedMenuItem(locationId, product.id, "ka"), null)
  assert.equal(getCachedMenuItem(getMockId("location/leonidze"), product.id, "en"), null)
  await loadMenuItem(locationId, product.id, "ka")
  assert.equal(requests, 2)
})
