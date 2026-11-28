import assert from "node:assert/strict"
import { test } from "node:test"
import { normalizeProductImage } from "@/lib/admin/products/normalizeProductImage"
test("declared upload types are normalized to the JPEG, PNG, or WebP bytes", async () => {
  for (const { bytes, name, type } of [
    { bytes: [255, 216, 255], name: "photo.jpg", type: "image/jpeg" },
    { bytes: [137, 80, 78, 71, 13, 10, 26, 10], name: "photo.png", type: "image/png" },
    { bytes: [82, 73, 70, 70, 1, 0, 0, 0, 87, 69, 66, 80], name: "photo.webp", type: "image/webp" },
  ]) {
    const source = new File([new Uint8Array(bytes)], "photo.png", { type: "image/x-png" })
    const result = await normalizeProductImage(source)
    assert.ok("file" in result)
    assert.equal(result.file.type, type)
    assert.equal(result.file.name, name)
    assert.deepEqual(new Uint8Array(await result.file.arrayBuffer()), new Uint8Array(bytes))
  }
})

test("a supported extension and mime cannot pass through unrelated file bytes", async () => {
  assert.deepEqual(
    await normalizeProductImage(new File(["%PDF-1.7"], "document.png", { type: "image/png" })),
    { error: "imageType" }
  )
  assert.deepEqual(
    await normalizeProductImage(new File([new Uint8Array([255, 216, 255])], "photo.gif")),
    { error: "imageType" }
  )
  assert.deepEqual(await normalizeProductImage(new File([], "empty.jpg")), { error: "imageRead" })
})
