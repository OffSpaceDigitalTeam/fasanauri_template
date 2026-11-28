import assert from "node:assert/strict"
import { test } from "node:test"
import { getMenuCatalog } from "@/lib/admin/products/getMenuCatalog"
import { getProductFromDraft } from "@/lib/admin/products/getProductFromDraft"
import { createLocalizedProductSchema } from "@/schemas/admin/localizedProductSchema"
import { categorySchema } from "@/schemas/admin/categorySchema"
import type { IAdminCategory } from "@/types/admin/api/catalog"

const categories: IAdminCategory[] = [
  {
    id: "category-id",
    sortOrder: 3,
    visible: false,
    translations: { ka: "კატეგორია", en: "Category", ru: "Категория" },
    items: [
      {
        id: "item-id",
        categoryId: "category-id",
        priceMinor: 1234,
        imageKey: "restaurant/item.webp",
        sortOrder: 7,
        available: false,
        visible: false,
        translations: {
          ka: { name: "კერძი", description: null },
          en: { name: "Dish", description: null },
        },
        groupIds: ["modifier-id"],
      },
    ],
  },
]

test("admin catalog mapping retains hidden/unavailable drafts, storage keys and modifier attachments", () => {
  const { products, categories: mapped } = getMenuCatalog(categories, "en")
  assert.equal(products.length, 1)
  assert.equal(products[0].visible, false)
  assert.equal(products[0].available, false)
  assert.equal(products[0].priceTetri, 1234)
  assert.equal(products[0].imageKey, "restaurant/item.webp")
  assert.equal(products[0].description, null)
  assert.deepEqual(products[0].groupIds, ["modifier-id"])
  assert.deepEqual(products[0].translations.ru, { name: "", description: null })
  assert.equal(mapped[0].visible, false)
  assert.equal(mapped[0].sortOrder, 3)
  assert.equal(products[0].imageURL, null)
  assert.equal(Object.hasOwn(mapped[0], "items"), false)
})

test("editing preserves catalog metadata and normalizes empty descriptions to null", () => {
  const initialProduct = getMenuCatalog(categories, "en").products[0]
  const values = createLocalizedProductSchema(["category-id"]).parse({
    categoryId: "category-id",
    price: "12.35",
    available: true,
    translations: {
      ka: { name: "კერძი", description: "" },
      en: { name: "Updated dish", description: "" },
      ru: { name: "Блюдо", description: "" },
    },
  })

  const draft = {
    values,
    initialProduct,
    imageURL: initialProduct.imageURL,
    locale: "en" as const,
    sortOrder: 99,
  }

  const updated = getProductFromDraft(draft)
  assert.equal(updated.id, initialProduct.id)
  assert.equal(updated.sortOrder, 7)
  assert.equal(updated.visible, false)
  assert.equal(updated.available, true)
  assert.equal(updated.priceTetri, 1235)
  assert.equal(updated.name, "Updated dish")
  assert.equal(updated.imageKey, initialProduct.imageKey)
  assert.deepEqual(updated.groupIds, ["modifier-id"])
  assert.equal(updated.translations.en.description, null)
  assert.equal(getProductFromDraft({ ...draft, imageRemoved: true }).imageKey, null)
  assert.equal(getProductFromDraft({ ...draft, imageURL: null }).imageKey, initialProduct.imageKey)
  assert.equal(initialProduct.priceTetri, 1234)
})

test("incomplete drafts have display labels while their missing translation fields stay empty", () => {
  const [category] = categories
  const [item] = category.items
  const catalog = getMenuCatalog(
    [{ ...category, translations: {}, items: [item, { ...item, translations: {} }] }],
    "ru"
  )

  assert.equal(catalog.categories[0].name, "Категория без названия")
  assert.equal(catalog.categories[0].translations.ru, "")
  assert.equal(catalog.products[0].name, "კერძი")
  assert.equal(catalog.products[0].translations.ru.name, "")
  assert.equal(catalog.products[1].name, "Товар без названия")
})

test("category names require all three languages and validate inactive-language content", () => {
  const translations = { ka: "კატეგორია", en: "Category", ru: "Категория" }
  assert.equal(categorySchema.safeParse({ translations }).success, true)
  assert.equal(
    categorySchema.safeParse({ translations: { ...translations, ru: " " } }).success,
    false
  )
  assert.equal(
    categorySchema.safeParse({ translations: { ...translations, en: "a".repeat(201) } }).success,
    false
  )
})
