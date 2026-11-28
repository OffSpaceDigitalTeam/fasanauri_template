import assert from "node:assert/strict"
import { test } from "node:test"

import { createProductSchema } from "@/schemas/admin/productSchema"

const productSchema = createProductSchema(["category-id"])

const draft = { name: "Sample dish", description: "", categoryId: "category-id", price: "25.50" }

test("product drafts trim names and accept zero and maximum backend-compatible prices", () => {
  assert.equal(productSchema.parse({ ...draft, name: "  Sample dish  " }).name, "Sample dish")

  for (const price of ["0", "0.01", "25.50", "21474836.47"]) {
    assert.equal(productSchema.safeParse({ ...draft, price }).success, true, price)
  }
})

test("price validation rejects negative, excessive precision, malformed and out-of-range values", () => {
  for (const price of [
    "",
    "-1",
    "1.001",
    "1e3",
    "Infinity",
    "1,50",
    "21474836.48",
    "0000020169.00",
  ]) {
    assert.equal(productSchema.safeParse({ ...draft, price }).success, false, price)
  }
})

test("draft validation rejects blank names, overlong content, and unknown categories", () => {
  for (const input of [
    { ...draft, name: "   " },
    { ...draft, name: "a".repeat(201) },
    { ...draft, description: "a".repeat(4001) },
    { ...draft, categoryId: "unknown" },
  ]) {
    assert.equal(productSchema.safeParse(input).success, false)
  }
})

test("price feedback separates malformed amounts from the backend storage ceiling", () => {
  for (const [price, message] of [
    ["1.001", "invalidPrice"],
    ["21474836.48", "priceTooHigh"],
  ]) {
    const result = productSchema.safeParse({ ...draft, price })
    assert.equal(result.success, false)

    if (!result.success) {
      assert.equal(result.error.issues[0].message, message)
    }
  }
})

test("product categories must belong to the active menu, including newly created categories", () => {
  const schema = createProductSchema(["main", "new-category-id"])
  assert.equal(schema.safeParse({ ...draft, categoryId: "new-category-id" }).success, true)
  assert.equal(schema.safeParse({ ...draft, categoryId: "foreign-category-id" }).success, false)
  assert.equal(schema.safeParse({ ...draft, categoryId: "" }).success, false)
})
