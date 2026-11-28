import assert from "node:assert/strict"
import { fixtureId } from "./fixtureId.mjs"

export const checkMenuAvailability = async (origin, cookie, fixture) => {
  const { menuId, itemId, locationId, alternateLocationId } = fixture.ids
  const locationIds = [locationId, alternateLocationId]
  const path = `${origin}/api/admin?menuId=${menuId}`
  const mutate = (command) =>
    fetch(path, {
      method: "POST",
      headers: { cookie, origin, "content-type": "application/json" },
      body: JSON.stringify(command),
    })

  const publicStatuses = () =>
    Promise.all(
      locationIds.map(async (id) => {
        const response = await fetch(`${origin}/api/locations/${id}/menu/items/${itemId}?locale=en`)

        return response.status
      })
    )

  assert.equal(
    (await mutate({ operation: "visibility", menuId, itemId, visible: true })).status,
    200
  )
  const command = { operation: "menuAvailability", menuId, itemId, available: true }

  fixture.state.role = "staff"

  try {
    assert.equal((await mutate({ ...command, itemId: fixtureId(99) })).status, 404)
    assert.equal((await mutate({ ...command, locationId })).status, 400)
    assert.equal((await mutate(command)).status, 200)
    assert.deepEqual(await publicStatuses(), [200, 200])

    fixture.state.availabilityFailureLocation = alternateLocationId
    const partial = await mutate({ ...command, available: false })
    assert.equal(partial.status, 503)
    assert.equal((await partial.json()).code, "apiMutationUncertain")
    assert.deepEqual(await publicStatuses(), [404, 200])
    fixture.state.availabilityFailureLocation = null

    const off = await mutate({ ...command, available: false })
    assert.equal(off.status, 200)
    assert.deepEqual(await off.json(), { menuId, itemId, available: false, locationIds })
    assert.deepEqual(await publicStatuses(), [404, 404])
  } finally {
    fixture.state.role = "owner"
    fixture.state.availabilityFailureLocation = null
  }

  const { menu } = await (await fetch(path, { headers: { cookie } })).json()
  const item = menu.categories.flatMap(({ items }) => items).find(({ id }) => id === itemId)
  assert.ok(item)
  const { categoryId, priceMinor, imageKey, sortOrder, visible, translations } = item
  const update = {
    operation: "updateItem",
    menuId,
    itemId,
    keepImage: true,
    data: { categoryId, priceMinor, imageKey, sortOrder, visible, translations, available: true },
  }

  assert.equal((await mutate({ ...update, applyAvailabilityToLocations: true })).status, 200)
  assert.deepEqual(await publicStatuses(), [200, 200])

  assert.equal(
    (
      await mutate({
        operation: "availability",
        menuId,
        itemId,
        locationId: alternateLocationId,
        available: false,
      })
    ).status,
    200
  )
  const unchanged = await mutate({
    ...update,
    applyAvailabilityToLocations: false,
    data: { ...update.data, available: false },
  })

  assert.equal(unchanged.status, 200)
  const saved = await unchanged.json()
  assert.equal(
    saved.menu.categories.flatMap(({ items }) => items).find(({ id }) => id === itemId).available,
    true
  )
  assert.deepEqual(await publicStatuses(), [200, 404])
  console.log(
    "Menu availability, partial-write recovery, and product saves passed across two locations."
  )
}
