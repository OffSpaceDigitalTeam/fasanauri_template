import assert from "node:assert/strict"
import { test } from "node:test"
import { createLocalizedProductSchema } from "@/schemas/admin/localizedProductSchema"
import { localizeProduct } from "@/lib/admin/products/localizeProduct"
import type { IProduct } from "@/types/admin/product"

const translations = {
  ka: { name: "Georgian name", description: "Georgian description" },
  en: { name: "English name", description: "English description" },
  ru: { name: "Russian name", description: "Russian description" },
}

const draft = { translations, categoryId: "main", price: "25.50", available: false }

test("localized product validation preserves every language and shared availability/price", () => {
  const result = createLocalizedProductSchema(["main"]).parse(draft)
  assert.deepEqual(result.translations, translations)
  assert.equal(result.available, false)
  assert.equal(result.price, "25.50")
})

test("a multilingual product needs a nonblank name in every language", () => {
  const empty = { name: "   ", description: "" }
  const result = createLocalizedProductSchema(["main"]).safeParse({
    ...draft,
    translations: { ...translations, en: empty },
  })

  assert.equal(result.success, false)

  if (!result.success) {
    assert.ok(result.error.issues.some((issue) => issue.path.join(".") === "translations.en.name"))
  }
})

test("inactive language errors and foreign menu categories are validated", () => {
  const schema = createLocalizedProductSchema(["main"])
  assert.equal(
    schema.safeParse({
      ...draft,
      translations: { ...translations, ru: { name: "Name", description: "a".repeat(4001) } },
    }).success,
    false
  )
  assert.equal(schema.safeParse({ ...draft, categoryId: "foreign-category" }).success, false)
})

test("product display uses the exact selected translation without changing the record", () => {
  const product: IProduct = {
    id: "item",
    name: "Original",
    description: "Original description",
    translations,
    categoryId: "main",
    priceTetri: 2550,
    imageURL: null,
    imageKey: null,
    sortOrder: 0,
    available: true,
    visible: true,
    groupIds: [],
  }

  assert.equal(localizeProduct(product, "ru").name, "Russian name")
  const missing = {
    ...product,
    translations: { ...translations, en: { name: "", description: "" } },
  }

  assert.equal(localizeProduct(missing, "en").name, "")
  assert.equal(localizeProduct(missing, "en").description, "")
  assert.equal(product.name, "Original")
})
