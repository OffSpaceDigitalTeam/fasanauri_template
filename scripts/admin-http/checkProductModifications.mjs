import assert from "node:assert/strict"
import { fixtureId } from "./fixtureId.mjs"

export const checkProductModifications = async (request, mutate, { ids, state }) => {
  const { menuId, itemId } = ids
  const otherItem = fixtureId(200)
  const translations = { ka: "Pepper", en: "Pepper", ru: "Pepper" }
  const data = { minSelections: 0, maxSelections: 1, translations }
  const scope = { menuId, itemId }
  const create = { ...scope, operation: "createModifierGroup", data }
  const readCatalog = async () => (await request(`/api/admin?menuId=${menuId}`)).json()
  const before = (await readCatalog()).menu.modifierGroups.length

  state.rejectModifierAttachment = true

  try {
    assert.equal((await mutate(create)).status, 409)
    assert.equal((await readCatalog()).menu.modifierGroups.length, before)
  } finally {
    state.rejectModifierAttachment = false
  }

  assert.equal((await mutate({ ...create, data: { ...data, minSelections: 1 } })).status, 400)
  const created = await mutate(create)
  assert.equal(created.status, 200)
  const { createdModificationId: groupId, menu } = await created.json()
  const items = menu.categories.flatMap((category) => category.items)
  assert.deepEqual(items.find(({ id }) => id === itemId).groupIds, [groupId])
  assert.deepEqual(items.find(({ id }) => id === otherItem).groupIds, [])

  const readChoices = (productId) =>
    request(`/api/admin?menuId=${menuId}&itemId=${productId}&groupId=${groupId}`)

  assert.deepEqual(await (await readChoices(itemId)).json(), { shared: false, options: [] })
  assert.equal((await readChoices(otherItem)).status, 404)

  for (const [sortOrder, name] of ["With pepper", "No pepper"].entries()) {
    const choice = await mutate({
      ...scope,
      operation: "createModifierOption",
      groupId,
      data: {
        sortOrder,
        available: true,
        priceDeltaTetri: 0,
        translations: { ka: name, en: name, ru: name },
      },
    })

    assert.equal(choice.status, 200)
  }

  const edit = {
    ...scope,
    operation: "updateModifierGroup",
    groupId,
    data: { ...data, minSelections: 1 },
  }

  assert.equal((await mutate(edit)).status, 200)

  // simulate a group previously shared by a menu editor.
  const shared = await mutate({
    ...scope,
    itemId: otherItem,
    operation: "itemModifierGroups",
    groupIds: [groupId],
  })

  assert.equal(shared.status, 200)
  assert.equal((await (await readChoices(itemId)).json()).shared, true)
  const writes = state.writes
  const conflict = await mutate(edit)
  assert.equal(conflict.status, 409)
  assert.equal((await conflict.json()).code, "apiSharedModification")
  assert.equal(state.writes, writes)

  const detached = await mutate({ ...scope, operation: "detachItemModification", groupId })
  assert.equal(detached.status, 200)
  assert.equal((await readChoices(itemId)).status, 404)
  assert.equal((await (await readChoices(otherItem)).json()).shared, false)
  console.log(
    "Product-specific modifications, choices, attachment recovery and shared records passed."
  )
}
