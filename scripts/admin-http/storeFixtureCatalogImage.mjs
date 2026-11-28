import { randomUUID } from "node:crypto"
import { getFixtureImageUrl } from "./getFixtureImageUrl.mjs"

export const storeFixtureCatalogImage = async (menu, collection, recordId, body, state) => {
  const category = collection === "categories"
  const records = category ? menu.categories : menu.categories.flatMap(({ items }) => items)
  const record = records.find(({ id }) => id === recordId)
  const file = body instanceof FormData ? body.get("file") : null

  if (!record) {
    return { status: 404, body: {} }
  }

  if (!(file instanceof File) || [...body.keys()].length !== 1) {
    return { status: 400, body: {} }
  }

  if (state.imageWriteFailed) {
    return { status: 503, body: { message: "R2 image storage is not configured" } }
  }

  state.lastImage = {
    [category ? "categoryId" : "itemId"]: recordId,
    type: file.type,
    bytes: Buffer.from(await file.arrayBuffer()),
  }
  const extension = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[file.type]
  const version = category ? `-${randomUUID()}` : ""
  record.imageKey = `fixture-image-${recordId}${version}.${extension}`

  return {
    status: 201,
    body: { imageKey: record.imageKey, imageUrl: getFixtureImageUrl(record.imageKey) },
  }
}
