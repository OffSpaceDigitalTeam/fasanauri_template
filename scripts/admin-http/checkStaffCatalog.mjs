import assert from "node:assert/strict"

export const checkStaffCatalog = async (origin, cookie, fixture) => {
  const { menuId, itemId, locationId } = fixture.ids
  const path = `${origin}/api/admin?menuId=${menuId}`
  const mutate = (command) =>
    fetch(path, {
      method: "POST",
      headers: { cookie, origin, "content-type": "application/json" },
      body: JSON.stringify(command),
    })

  fixture.state.role = "staff"

  try {
    assert.equal((await fetch(path, { headers: { cookie } })).status, 200)
    const writes = fixture.state.writes
    const denied = await mutate({ operation: "visibility", menuId, itemId, visible: true })
    assert.equal(denied.status, 403)
    assert.equal((await denied.json()).code, "apiOwnerRequired")
    assert.equal(fixture.state.writes, writes)
    const change = await mutate({
      operation: "availability",
      menuId,
      itemId,
      locationId,
      available: true,
    })

    assert.equal(change.status, 200)
    assert.deepEqual(await change.json(), { menuId, itemId, locationId, available: true })
  } finally {
    fixture.state.role = "owner"
  }
}
