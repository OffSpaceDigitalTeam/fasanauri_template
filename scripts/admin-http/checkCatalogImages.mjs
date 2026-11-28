import assert from "node:assert/strict"

export const checkCatalogImages = async (origin, cookie, fixture) => {
  const { categoryId, itemId, locationId, menuId } = fixture.ids
  const adminPath = `${origin}/api/admin?menuId=${menuId}&offset=0`
  const publicPath = `${origin}/api/locations/${locationId}/menu/items`
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAcG+1vMAAAAASUVORK5CYII=",
    "base64"
  )

  const file = new File([png], "photo.png", { type: "image/png" })
  const data = {
    categoryId,
    priceMinor: 1650,
    imageKey: null,
    sortOrder: 0,
    available: true,
    visible: true,
    translations: Object.fromEntries(
      ["ka", "en", "ru"].map((locale) => [locale, { name: "Dish with photo", description: null }])
    ),
  }

  const create = { operation: "createItem", menuId, data }
  const upload = (command, image = file, headers = {}) => {
    const body = new FormData()
    body.set("command", JSON.stringify(command))
    body.set("file", image)

    return fetch(adminPath, { method: "POST", headers: { cookie, origin, ...headers }, body })
  }

  const writeCount = fixture.state.writes
  const read = await fetch(adminPath, { headers: { cookie } })
  assert.equal(read.status, 200)
  const original = (await read.json()).menu.categories[0].items.find((item) => item.id === itemId)
  assert.equal(original.imageURL, null)
  assert.equal(Object.hasOwn(original, "imageUrl"), false)
  assert.equal((await upload(create, file, { origin: "https://other.example.test" })).status, 403)
  assert.equal((await upload(create, file, { cookie: "" })).status, 401)
  assert.equal(
    (await upload(create, new File([png], "photo.avif", { type: "image/avif" }))).status,
    400
  )
  const unsupported = await upload(
    create,
    new File(["%PDF-1.7"], "document.png", { type: "image/png" })
  )

  assert.equal(unsupported.status, 400)
  assert.equal((await unsupported.json()).code, "imageType")
  assert.equal(
    (
      await upload(
        create,
        new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.png", { type: "image/png" })
      )
    ).status,
    413
  )
  assert.equal(
    (await upload({ operation: "visibility", menuId, itemId, visible: true })).status,
    400
  )
  fixture.state.role = "staff"

  try {
    const denied = await upload(create)
    assert.equal(denied.status, 403)
    assert.equal((await denied.json()).code, "apiOwnerRequired")
  } finally {
    fixture.state.role = "owner"
  }

  assert.equal(fixture.state.writes, writeCount)
  fixture.state.imageWriteFailed = true
  const partial = await upload(create)
  fixture.state.imageWriteFailed = false
  assert.equal(partial.status, 200)
  const saved = await partial.json()
  const { itemId: newId } = saved.imageUploadFailure
  assert.equal(saved.imageUploadFailure.code, "imageStorageUnconfigured")
  const savedItem = saved.menu.categories[0].items.find(({ id }) => id === newId)
  assert.equal(savedItem.imageURL, null)
  const update = { operation: "updateItem", menuId, itemId: newId, data }
  const retried = await upload(update, new File([png], "photo.png", { type: "image/jpeg" }))
  assert.equal(retried.status, 200)
  const result = await retried.json()
  assert.equal(result.imageUploadFailure, undefined)
  const results = result.menu.categories[0].items.filter(
    ({ priceMinor }) => priceMinor === data.priceMinor
  )

  assert.deepEqual(
    results.map(({ id }) => id),
    [newId]
  )
  assert.deepEqual(fixture.state.lastImage, { itemId: newId, type: "image/png", bytes: png })
  const imageURL = `https://media.example.test/fixture-image-${newId}.png`
  assert.equal(results[0].imageURL, imageURL)

  for (const locale of ["ka", "en", "ru"]) {
    const item = await fetch(`${publicPath}/${newId}?locale=${locale}`)
    assert.equal(item.status, 200)
    assert.equal((await item.json()).imageURL, imageURL)
    const page = await fetch(`${publicPath}?locale=${locale}`)
    assert.equal(page.status, 200)
    assert.equal((await page.json()).items.find(({ id }) => id === newId).imageURL, imageURL)
  }

  fixture.state.imageWriteFailed = true
  const replacement = await upload(update)
  fixture.state.imageWriteFailed = false
  assert.equal(replacement.status, 200)
  const retained = await replacement.json()
  assert.equal(retained.imageUploadFailure.itemId, newId)
  assert.equal(retained.menu.categories[0].items.find(({ id }) => id === newId).imageURL, imageURL)

  const removed = await fetch(adminPath, {
    method: "POST",
    headers: { cookie, origin, "content-type": "application/json" },
    body: JSON.stringify(update),
  })

  assert.equal(removed.status, 200)
  const detail = await fetch(`${publicPath}/${newId}?locale=en`)
  assert.equal((await detail.json()).imageURL, null)
  console.log(
    "Product image response compatibility, upload, retry, permissions, and storefront cache invalidation passed."
  )
}
