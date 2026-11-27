import assert from "node:assert/strict"
import { test } from "node:test"

import { ApiError } from "@/api/apiError"
import { getLocationMenuItem } from "@/api/client/getLocationMenuItem"
import { priceCheckCart } from "@/api/client/priceCheckCart"
import { getMenuItemPage } from "@/api/client/getMenuItemPage"
import { getMockId } from "@/api/mock/catalog/getMockId"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { locationMenuSchema, menuItemSummarySchema } from "@/schemas/api/locationMenuSchema"

test("browser API clients preserve upstream statuses without sending authorization", async (context) => {
  const originalFetch = globalThis.fetch
  context.after(() => {
    globalThis.fetch = originalFetch
  })
  const locationId = getMockId("location/dolidze")

  for (const status of [400, 401, 403, 404, 409, 503]) {
    globalThis.fetch = async (input, init): Promise<Response> => {
      assert.ok(String(input).startsWith("/api/locations/"))
      assert.equal(new Headers(init?.headers).has("Authorization"), false)

      return Response.json({ message: "Backend failure", issues: [] }, { status })
    }

    const expected = (error: unknown): boolean =>
      error instanceof ApiError && error.status === status

    await assert.rejects(getLocationMenuItem(locationId, getMockId("item/salad"), "ka"), expected)
    await assert.rejects(
      priceCheckCart(locationId, {
        locale: "ka",
        items: [{ menuItemId: getMockId("item/salad"), quantity: 1, modifierOptionIds: [] }],
      }),
      expected
    )
  }
})

test("published menus require the backend priceMinor field", () => {
  const menu = getMockMenu(getMockId("location/dolidze"), "en")
  const item = menu.categories[0].items[0]
  assert.equal(typeof item.priceMinor, "number")
  assert.equal(locationMenuSchema.safeParse(menu).success, true)
  const { priceMinor, ...fields } = item
  const [firstCategory, ...otherCategories] = menu.categories
  const invalidCategory = {
    ...firstCategory,
    items: [{ ...fields, priceTetri: priceMinor }, ...firstCategory.items.slice(1)],
  }

  assert.equal(
    locationMenuSchema.safeParse({ ...menu, categories: [invalidCategory, ...otherCategories] })
      .success,
    false
  )
})

test("menu search sends the committed text and category together in one scoped request", async (context) => {
  const originalFetch = globalThis.fetch
  context.after(() => {
    globalThis.fetch = originalFetch
  })
  const locationId = getMockId("location/dolidze")
  const menu = getMockMenu(locationId, "en")
  const category = menu.categories[0]
  const summary = menuItemSummarySchema.parse({ ...category.items[0], categoryId: category.id })
  const search = summary.name.slice(0, 4)
  let requests = 0
  globalThis.fetch = async (input): Promise<Response> => {
    requests += 1
    const url = new URL(String(input), "http://localhost")
    assert.equal(url.pathname, `/api/locations/${locationId}/menu/items`)
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      locale: "en",
      offset: "20",
      search,
      categoryId: category.id,
    })

    return Response.json({
      locale: "en",
      locationId,
      menuId: menu.menuId,
      items: [summary],
      pagination: { limit: 20, offset: 20, hasMore: false },
    })
  }

  const result = await getMenuItemPage(
    locationId,
    "en",
    20,
    category.id,
    new AbortController().signal,
    search
  )

  assert.equal(requests, 1)
  assert.equal(result.items[0].id, summary.id)
})
