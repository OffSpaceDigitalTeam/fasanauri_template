import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"

export const checkCategoryImages = async (origin, cookie, fixture) => {
  const { menuId, locationId, alternateLocationId } = fixture.ids
  const path = `${origin}/api/admin?menuId=${menuId}`
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAcG+1vMAAAAASUVORK5CYII=",
    "base64"
  )

  const file = new File([png], "category.png", { type: "image/png" })
  const data = {
    sortOrder: 9,
    visible: true,
    translations: { ka: "სატესტო კატეგორია", en: "Category with photo", ru: "Категория с фото" },
  }

  const create = { menuId, operation: "createCategory", data }
  const post = (command, photo, extraHeaders) => {
    const headers = { origin, cookie, ...extraHeaders }

    if (!photo) {
      headers["content-type"] = "application/json"

      return fetch(path, { method: "POST", headers, body: JSON.stringify(command) })
    }

    const body = new FormData()
    body.set("command", JSON.stringify(command))
    body.set("file", photo)

    return fetch(path, { method: "POST", headers, body })
  }

  const publicCategory = async (id, locale, categoryId) => {
    const response = await fetch(`${origin}/api/locations/${id}/menu?locale=${locale}`)
    assert.equal(response.status, 200)

    return (await response.json()).categories.find(({ id }) => id === categoryId)
  }

  const writes = fixture.state.writes
  assert.equal((await post(create, file, { cookie: "" })).status, 401)
  assert.equal((await post(create, file, { origin: "https://other.example.test" })).status, 403)
  fixture.state.role = "staff"

  try {
    assert.equal((await post(create, file)).status, 403)
  } finally {
    fixture.state.role = "owner"
  }

  assert.equal(
    (await post({ ...create, operation: "updateCategory", categoryId: randomUUID() }, file)).status,
    404
  )
  assert.equal(
    (await post(create, new File(["not an image"], "category.png", { type: "image/png" }))).status,
    400
  )
  assert.equal(fixture.state.writes, writes)

  fixture.state.categoryImagesSupported = false

  try {
    const unsupported = await post(create, file)
    assert.equal(unsupported.status, 422)
    assert.equal((await unsupported.json()).code, "categoryImageUnsupported")
    assert.equal(fixture.state.writes, writes)

    const basic = await post({
      ...create,
      data: {
        ...data,
        translations: { ...data.translations, en: "Category without photo support" },
      },
    })

    assert.equal(basic.status, 200)
    assert.ok((await basic.json()).menu.categories.every(({ imageKey }) => imageKey === undefined))
  } finally {
    fixture.state.categoryImagesSupported = true
  }

  fixture.state.imageWriteFailed = true

  try {
    const partial = await post(create, file)
    assert.equal(partial.status, 200)
    const saved = await partial.json()
    const { categoryId, code } = saved.imageUploadFailure
    assert.equal(code, "imageStorageUnconfigured")
    assert.equal(saved.menu.categories.find(({ id }) => id === categoryId).imageURL, null)

    const update = { menuId, operation: "updateCategory", categoryId, data }
    assert.equal(
      (await post({ ...update, data: { ...data, removeImage: true } }, file)).status,
      400
    )
    assert.equal((await publicCategory(locationId, "en", categoryId)).imageURL, null)
    fixture.state.imageWriteFailed = false

    const uploaded = await post(update, file)
    assert.equal(uploaded.status, 200)
    const result = await uploaded.json()
    assert.equal(result.imageUploadFailure, undefined)
    const category = result.menu.categories.find(({ id }) => id === categoryId)
    assert.deepEqual(
      result.menu.categories
        .filter(({ translations }) => translations.en === data.translations.en)
        .map(({ id }) => id),
      [categoryId]
    )
    assert.deepEqual(fixture.state.lastImage, { categoryId, type: "image/png", bytes: png })
    assert.equal(category.imageURL, `https://media.example.test/${category.imageKey}`)

    for (const [locale, name] of Object.entries(data.translations)) {
      for (const id of [locationId, alternateLocationId]) {
        const published = await publicCategory(id, locale, categoryId)
        assert.equal(published.name, name)
        assert.equal(published.imageURL, category.imageURL)
        assert.equal(Object.hasOwn(published, "imageKey"), false)
      }
    }

    fixture.state.imageWriteFailed = true
    const failed = await post(update, file)
    const retained = await failed.json()
    assert.equal(retained.imageUploadFailure.categoryId, categoryId)
    assert.equal(
      retained.menu.categories.find(({ id }) => id === categoryId).imageURL,
      category.imageURL
    )
    fixture.state.imageWriteFailed = false

    const renamed = await post({
      ...update,
      data: { ...data, translations: { ...data.translations, en: "Renamed category" } },
    })

    assert.equal(renamed.status, 200)
    assert.equal((await publicCategory(locationId, "en", categoryId)).imageURL, category.imageURL)
    const replaced = await post(update, file)
    assert.equal(replaced.status, 200)
    const replacement = await publicCategory(locationId, "en", categoryId)
    assert.notEqual(replacement.imageURL, category.imageURL)
    assert.equal(
      replacement.imageURL,
      (await replaced.json()).menu.categories.find(({ id }) => id === categoryId).imageURL
    )

    const removed = await post({ ...update, data: { ...data, removeImage: true } })
    assert.equal(removed.status, 200)
    assert.equal((await publicCategory(locationId, "en", categoryId)).imageURL, null)
  } finally {
    fixture.state.imageWriteFailed = false
  }

  console.log(
    "Category photo permissions, upload, retry, replacement, removal, and storefront cache invalidation passed."
  )
}
