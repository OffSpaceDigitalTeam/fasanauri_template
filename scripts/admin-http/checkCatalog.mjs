import assert from "node:assert/strict"
import { fixtureId } from "./fixtures.mjs"
import { checkModifierOptions } from "./checkModifierOptions.mjs"
import { checkProductModifications } from "./checkProductModifications.mjs"

export const checkCatalog = async (origin, cookie, fixture) => {
  const { menuId, itemId, categoryId, locationId, groupId } = fixture.ids
  const request = (path, options = {}) =>
    fetch(`${origin}${path}`, {
      redirect: "manual",
      ...options,
      headers: { cookie, ...(options.headers ?? {}) },
    })

  const read = () => request(`/api/admin?menuId=${menuId}`)
  const mutate = (body, extraHeaders = {}, offset = 0) =>
    request(`/api/admin?offset=${offset}`, {
      method: "POST",
      headers: { origin, "content-type": "application/json", ...extraHeaders },
      body: JSON.stringify(body),
    })

  const visibility = { operation: "visibility", menuId, itemId, visible: false }
  const publicItem = () => request(`/api/locations/${locationId}/menu/items/${itemId}?locale=en`)

  let response = await read()
  assert.equal(response.status, 200)
  assert.match(response.headers.get("cache-control"), /no-store/)
  const { menu, pagination } = await response.json()
  const original = menu.categories[0].items[0]
  assert.deepEqual(fixture.state.itemPageOffsets, [0])
  assert.equal(menu.categories[0].items.length, 24)
  assert.deepEqual(pagination, { limit: 24, offset: 0, hasMore: true })
  const finalPage = await request(`/api/admin?menuId=${menuId}&offset=96`)
  assert.equal(finalPage.status, 200)
  const final = await finalPage.json()
  assert.equal(final.items.length, 8)
  assert.equal(final.items.at(-1).id, fixtureId(302))
  assert.deepEqual(final.pagination, { limit: 24, offset: 96, hasMore: false })
  assert.deepEqual(fixture.state.itemPageOffsets, [0, 96])
  assert.equal((await request(`/api/admin?menuId=${menuId}&offset=1`)).status, 400)
  assert.equal(menu.modifierGroups[0].id, groupId)
  assert.equal(fixture.state.modifierOptionReads, 0)
  assert.equal(original.priceMinor, 1234)
  assert.equal((await request(`/api/admin?menuId=${fixtureId(99)}`)).status, 404)
  assert.equal((await mutate(visibility, { origin: "https://evil.example.test" })).status, 403)
  assert.equal((await mutate(visibility, { "sec-fetch-site": "cross-site" })).status, 403)
  assert.equal((await mutate({ ...visibility, restaurantId: fixtureId(99) })).status, 400)
  assert.equal((await mutate({ ...visibility, itemId: fixtureId(99) })).status, 404)
  assert.equal((await mutate({ ...visibility, operation: "deleteItem" })).status, 400)
  assert.equal(fixture.state.writes, 0)
  assert.equal((await publicItem()).status, 200)
  assert.equal((await publicItem()).status, 200)
  assert.equal(fixture.state.publicItemReads, 1)
  assert.equal((await mutate(visibility)).status, 200)
  assert.equal((await publicItem()).status, 404)
  assert.equal(fixture.state.publicItemReads, 2)
  assert.equal(fixture.state.lastBody.priceMinor, 1234)
  assert.equal(fixture.state.lastBody.imageKey, "owned/image.webp")
  assert.equal(Object.hasOwn(fixture.state.lastBody, "groupIds"), false)
  assert.equal((await (await read()).json()).menu.categories[0].items[0].visible, false)

  const data = {
    categoryId,
    priceMinor: 2500,
    imageKey: null,
    sortOrder: 8,
    available: false,
    visible: true,
    translations: original.translations,
  }

  assert.equal(
    (
      await mutate({
        operation: "createItem",
        menuId,
        data: { ...data, imageKey: "foreign/image.webp" },
      })
    ).status,
    400
  )
  assert.equal(
    (await mutate({ operation: "createItem", menuId, data: { ...data, priceMinor: 1.5 } })).status,
    400
  )
  const created = await (await mutate({ operation: "createItem", menuId, data })).json()
  const newItem = created.menu.categories[0].items.find(
    (entry) => entry.priceMinor === data.priceMinor
  )

  assert.ok(newItem)
  assert.equal(
    (
      await mutate({
        operation: "updateItem",
        menuId,
        itemId: newItem.id,
        data: { ...data, priceMinor: 2600 },
      })
    ).status,
    200
  )
  assert.equal(
    (await (await read()).json()).menu.categories[0].items.find((entry) => entry.id === newItem.id)
      .priceMinor,
    2600
  )

  const availability = { operation: "availability", menuId, itemId, locationId, available: false }
  assert.equal((await mutate({ ...availability, locationId: fixtureId(99) })).status, 404)
  assert.equal((await mutate(availability)).status, 200)
  assert.deepEqual((await (await read()).json()).locations[0].itemAvailabilityOverrides, [
    { itemId, available: false },
  ])
  const attachments = { operation: "itemModifierGroups", menuId, itemId, groupIds: [groupId] }
  assert.equal((await mutate({ ...attachments, groupIds: [groupId, groupId] })).status, 400)
  assert.equal((await mutate({ ...attachments, groupIds: [fixtureId(99)] })).status, 404)
  const attached = await (await mutate(attachments)).json()
  assert.deepEqual(attached.menu.categories[0].items[0].groupIds, [groupId])
  const detached = await (await mutate({ ...attachments, groupIds: [] })).json()
  assert.deepEqual(detached.menu.categories[0].items[0].groupIds, [])

  const categoryData = {
    sortOrder: 1,
    visible: true,
    translations: { ka: "New", en: "New", ru: "New" },
  }

  const categoryResponse = await (
    await mutate({ operation: "createCategory", menuId, data: categoryData })
  ).json()

  const newCategory = categoryResponse.menu.categories.find(
    (category) => category.id !== categoryId
  )

  assert.ok(newCategory)
  assert.equal(
    (
      await mutate({
        operation: "updateCategory",
        menuId,
        categoryId: newCategory.id,
        data: { ...categoryData, sortOrder: 2 },
      })
    ).status,
    200
  )
  assert.equal(
    (await (await read()).json()).menu.categories.find((category) => category.id === newCategory.id)
      .sortOrder,
    2
  )

  const lastItemId = final.items.at(-1).id
  const laterWrite = await mutate({ ...visibility, itemId: lastItemId }, {}, 96)
  assert.equal(laterWrite.status, 200)
  const updated = await laterWrite.json()
  assert.equal(updated.menu.categories[0].items.length, 105)
  assert.equal(updated.menu.categories[0].items.at(-1).id, lastItemId)
  assert.equal(updated.menu.categories[0].items.at(-1).visible, false)

  const query = new URLSearchParams({ menuId, locale: "en", search: "fixture dish 103" })
  const pageCount = fixture.state.itemPageOffsets.length
  const search = await request(`/api/admin?${query}`)
  assert.equal(search.status, 200)
  assert.deepEqual(
    (await search.json()).items.map(({ id }) => id),
    [lastItemId]
  )
  assert.deepEqual(fixture.state.itemPageOffsets.slice(pageCount), [0, 100])
  query.set("categoryId", newCategory.id)
  const categorySearch = await request(`/api/admin?${query}`)
  assert.equal(categorySearch.status, 200)
  assert.deepEqual(await categorySearch.json(), {
    items: [],
    pagination: { limit: 24, offset: 0, hasMore: false },
  })
  query.set("search", "fixture dish")
  query.set("categoryId", categoryId)
  query.set("offset", "24")
  const searchPage = await (await request(`/api/admin?${query}`)).json()
  assert.equal(searchPage.items[0].id, fixtureId(224))
  assert.deepEqual(searchPage.pagination, { limit: 24, offset: 24, hasMore: true })
  query.set("search", "")
  const categoryPage = await (await request(`/api/admin?${query}`)).json()
  assert.equal(categoryPage.items.length, 24)
  assert.deepEqual(categoryPage.pagination, { limit: 24, offset: 24, hasMore: true })

  fixture.state.forbidden = true
  response = await read()
  assert.equal(response.status, 403)
  assert.equal((await response.json()).code, "apiForbidden")
  const writes = fixture.state.writes
  assert.equal((await mutate(visibility)).status, 403)
  assert.equal(fixture.state.writes, writes)
  fixture.state.forbidden = false
  fixture.state.unavailable = true
  response = await read()
  assert.equal(response.status, 503)
  const failed = await response.text()
  assert.doesNotMatch(failed, /private database detail|Fixture item|access_token/)
  fixture.state.unavailable = false
  fixture.state.invalidResponse = true
  assert.equal((await read()).status, 502)
  fixture.state.invalidResponse = false
  assert.equal(fixture.state.modifierOptionReads, 0)
  await checkModifierOptions(request, mutate, fixture)
  await checkProductModifications(request, mutate, fixture)
  console.log(
    "Catalog CRUD, visibility, location availability, refresh persistence, CSRF, validation and scope checks passed against isolated fixtures."
  )
}
