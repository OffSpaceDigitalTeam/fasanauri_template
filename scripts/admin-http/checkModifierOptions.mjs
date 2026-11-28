import assert from "node:assert/strict"

export const checkModifierOptions = async (request, mutate, fixture) => {
  const { menuId, groupId } = fixture.ids
  const readOptions = (selectedGroup) =>
    request(`/api/admin?menuId=${menuId}&groupId=${selectedGroup}`)

  assert.equal((await (await readOptions(groupId)).json()).length, 1)
  const labels = { ka: "Size", en: "Size", ru: "Size" }
  const data = { minSelections: 0, maxSelections: 2, translations: labels }
  const create = { operation: "createModifierGroup", menuId, data }
  assert.equal((await mutate({ ...create, data: { ...data, minSelections: 3 } })).status, 400)
  const pagesRead = fixture.state.itemPageOffsets.length
  const created = await mutate(create, {}, 96)
  assert.equal(created.status, 200)
  const { id } = (await created.json()).modifierGroups.find((group) => group.id !== groupId)
  assert.deepEqual(await (await readOptions(id)).json(), [])
  const updated = await mutate({
    operation: "updateModifierGroup",
    menuId,
    groupId: id,
    data: { ...data, maxSelections: 3 },
  })

  assert.equal(updated.status, 200)
  assert.equal(
    (await updated.json()).modifierGroups.find((group) => group.id === id).maxSelections,
    3
  )
  const option = { priceDeltaTetri: 350, sortOrder: 0, available: true, translations: labels }
  const creation = await mutate({
    operation: "createModifierOption",
    menuId,
    groupId: id,
    data: option,
  })

  assert.equal(creation.status, 200)
  const [saved] = await (await readOptions(id)).json()
  assert.equal(saved.priceDeltaTetri, 350)
  assert.deepEqual((await creation.json()).options, { groupId: id, items: [saved] })
  const change = {
    operation: "updateModifierOption",
    menuId,
    groupId: id,
    optionId: saved.id,
    data: { ...option, available: false },
  }

  const writes = fixture.state.writes
  assert.equal((await mutate({ ...change, groupId })).status, 404)
  assert.equal(fixture.state.writes, writes)
  assert.equal((await mutate(change)).status, 200)
  assert.equal((await (await readOptions(id)).json())[0].available, false)
  assert.equal(fixture.state.itemPageOffsets.length, pagesRead)
  fixture.state.optionWriteUnconfirmed = true
  const uncertain = await mutate({
    operation: "createModifierOption",
    menuId,
    groupId: id,
    data: { ...option, sortOrder: 1 },
  })

  assert.equal(uncertain.status, 503)
  assert.equal((await uncertain.json()).code, "apiMutationUncertain")
  assert.equal((await request(`/api/admin?menuId=${menuId}`)).status, 200)
  const refreshed = await (await readOptions(id)).json()
  assert.equal(refreshed.length, 2)
  assert.equal(refreshed[1].sortOrder, 1)
  console.log(
    "Modifier groups and options passed creation, editing, scope and uncertain-save recovery checks."
  )
}
