import assert from "node:assert/strict"
import { test } from "node:test"

import { getMenuCatalog } from "@/lib/admin/products/getMenuCatalog"
import { reopenCatalogDialog } from "@/lib/admin/products/reopenCatalogDialog"
import { makeMenu } from "@/tests/admin/fixtures/catalog"
import type { ICatalogCategoryDialog, ICatalogProductDialog } from "@/types/admin/catalogDialog"

test("a failed availability change reopens its details without replacing an open editor", () => {
  const {
    products: [product],
  } = getMenuCatalog(makeMenu().categories, "en")

  const details: ICatalogProductDialog = { kind: "product", product, editing: false }
  const editor: ICatalogProductDialog = { ...details, editing: true }
  assert.equal(reopenCatalogDialog(null, details), details)
  assert.equal(reopenCatalogDialog(editor, details), editor)
})

test("a failed product or category save can reopen its submitted draft", () => {
  const {
    products: [product],
    categories: [category],
  } = getMenuCatalog(makeMenu().categories, "en")

  const details: ICatalogProductDialog = { kind: "product", product, editing: false }
  const productSave: ICatalogProductDialog = {
    ...details,
    editing: true,
    draft: { ...product, priceTetri: product.priceTetri + 100 },
  }

  const categorySave: ICatalogCategoryDialog = {
    kind: "category",
    category,
    draft: { ...category, translations: { ...category.translations, en: "Updated category" } },
  }

  assert.equal(reopenCatalogDialog(details, productSave), productSave)
  assert.equal(reopenCatalogDialog(null, categorySave), categorySave)
})
