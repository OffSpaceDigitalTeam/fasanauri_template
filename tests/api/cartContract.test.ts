import assert from "node:assert/strict"
import { test } from "node:test"

import { priceMockCart } from "@/api/mock/cart/priceMockCart"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { getMockId } from "@/api/mock/catalog/getMockId"
import { checkCartPrices } from "@/api/client/checkCartPrices"
import { priceCheckRequestSchema } from "@/schemas/api/priceCheckRequestSchema"
import { priceCheckResponseSchema } from "@/schemas/api/priceCheckResponseSchema"
import { createTestModifierProduct } from "@/tests/fixtures/createTestModifierProduct"
import { localizeCartLines } from "@/lib/cart/localizeCartLines"

const locationId = getMockId("location/dolidze")

test("price check calculates per item modifiers and quantity from the published location menu", () => {
  const menu = getMockMenu(locationId, "en")
  const item = menu.categories
    .flatMap((category) => category.items)
    .find((product) => product.modifierGroups.length > 0)

  assert.ok(item)
  const option = item.modifierGroups[0].options[1]
  const result = priceMockCart(locationId, {
    locale: "en",
    items: [{ menuItemId: item.id, quantity: 3, modifierOptionIds: [option.id] }],
  })

  assert.equal(result.items[0].modifiersTotalTetri, option.priceDeltaTetri)
  assert.equal(result.items[0].lineTotalTetri, (item.priceMinor + option.priceDeltaTetri) * 3)
  assert.equal(result.foodTotalTetri, result.items[0].lineTotalTetri)
  assert.equal(priceCheckResponseSchema.safeParse(result).success, true)
})

test("price check rejects unavailable items and missing, duplicate, unknown or excessive choices", () => {
  const menu = getMockMenu(locationId, "ka")
  const item = menu.categories
    .flatMap((category) => category.items)
    .find((product) => product.modifierGroups.length > 0)

  assert.ok(item)
  const ids = item.modifierGroups[0].options.map((option) => option.id)

  for (const modifierOptionIds of [[], ids, [ids[0], ids[0]], [getMockId("item/salad")]]) {
    assert.throws(() =>
      priceMockCart(locationId, {
        items: [{ menuItemId: item.id, quantity: 1, modifierOptionIds }],
      })
    )
  }

  assert.throws(() =>
    priceMockCart(getMockId("location/leonidze"), {
      items: [{ menuItemId: getMockId("item/salad"), quantity: 1, modifierOptionIds: [] }],
    })
  )
})

test("price check input accepts only IDs and quantities with bounded, unique option lists", () => {
  const line = { menuItemId: getMockId("item/salad"), quantity: 1, modifierOptionIds: [] }
  assert.equal(priceCheckRequestSchema.safeParse({ items: [line] }).success, true)

  for (const request of [
    { items: [] },
    { items: Array.from({ length: 101 }, () => line) },
    { items: [{ ...line, quantity: 0 }] },
    { items: [{ ...line, quantity: 1.5 }] },
    { items: [{ ...line, priceTetri: 1 }] },
    { items: [{ ...line, modifierOptionIds: undefined }] },
    { items: [line], address: "not part of pricing" },
    { items: [line], locale: "fr" },
  ]) {
    assert.equal(priceCheckRequestSchema.safeParse(request).success, false)
  }
})

test("a price check during a language change leaves full content available for localization", async (context) => {
  const originalFetch = globalThis.fetch
  context.after(() => {
    globalThis.fetch = originalFetch
  })
  const menu = getMockMenu(locationId, "en")
  const category = menu.categories.find((entry) =>
    entry.items.some((entry) => entry.modifierGroups.length > 0)
  )!

  const product = category.items.find((entry) => entry.modifierGroups.length > 0)!
  const line = {
    product: {
      ...product,
      priceTetri: product.priceMinor,
      categoryId: category.id,
      locationId,
      locale: "en" as const,
      imageURL: "/images/placeholder_food.webp",
    },
    quantity: 1,
    modifierOptionIds: [product.modifierGroups[0].options[0].id],
  }

  globalThis.fetch = async (_input, init): Promise<Response> =>
    Response.json(priceMockCart(locationId, JSON.parse(String(init?.body))))
  const checked = await checkCartPrices([line], "ru")
  assert.equal(checked[0].product.locale, "en")
  const russian = getMockMenu(locationId, "ru")
  const translated = russian.categories
    .flatMap((entry) => entry.items)
    .find((entry) => entry.id === product.id)!

  const localized = localizeCartLines(checked, russian)[0]
  assert.equal(localized.product.locale, "ru")
  assert.equal(localized.product.description, translated.description)
  assert.equal(localized.product.modifierGroups[0].name, translated.modifierGroups[0].name)
})

test("checkout transmits no snapshot prices or contact data and applies checked modifier prices", async (context) => {
  const originalFetch = globalThis.fetch
  context.after(() => {
    globalThis.fetch = originalFetch
  })
  const product = createTestModifierProduct()
  const option = product.modifierGroups[0].options[1]
  const line = { product, modifierOptionIds: [option.id], quantity: 2 }
  globalThis.fetch = async (input, init): Promise<Response> => {
    assert.equal(input, `/api/locations/${product.locationId}/cart/price-check`)
    assert.deepEqual(JSON.parse(String(init?.body)), {
      locale: "en",
      items: [{ menuItemId: product.id, quantity: 2, modifierOptionIds: [option.id] }],
    })

    return Response.json({
      locationId: product.locationId,
      menuId: getMockId("menu/main-menu"),
      locale: "en",
      currency: "GEL",
      foodTotalTetri: 3400,
      items: [
        {
          menuItemId: product.id,
          itemName: product.name,
          quantity: 2,
          unitPriceTetri: 1300,
          modifiersTotalTetri: 400,
          lineTotalTetri: 3400,
          options: [{ optionId: option.id, optionName: "Large", priceDeltaTetri: 400 }],
        },
      ],
    })
  }

  const checked = await checkCartPrices([line], "en")
  assert.equal(checked[0].product.priceTetri, 1300)
  assert.equal(checked[0].product.modifierGroups[0].options[1].priceDeltaTetri, 400)
  assert.equal(product.priceTetri, 1200)
  globalThis.fetch = async (): Promise<Response> =>
    Response.json({ message: "Unavailable" }, { status: 409 })
  await assert.rejects(checkCartPrices([line], "en"))
  assert.equal(line.quantity, 2)
})

test("checkout rejects checked names that the cart cannot store", async (context) => {
  const originalFetch = globalThis.fetch
  context.after(() => {
    globalThis.fetch = originalFetch
  })

  const product = createTestModifierProduct()
  const option = product.modifierGroups[0].options[0]
  const line = { product, modifierOptionIds: [option.id], quantity: 1 }
  const total = product.priceTetri + option.priceDeltaTetri
  const pricedOption = {
    optionId: option.id,
    optionName: option.name,
    priceDeltaTetri: option.priceDeltaTetri,
  }

  const item = {
    menuItemId: product.id,
    itemName: product.name,
    quantity: line.quantity,
    unitPriceTetri: product.priceTetri,
    modifiersTotalTetri: option.priceDeltaTetri,
    lineTotalTetri: total,
    options: [pricedOption],
  }

  for (const invalidItem of [
    { ...item, itemName: "" },
    { ...item, options: [{ ...pricedOption, optionName: "" }] },
  ]) {
    globalThis.fetch = async (): Promise<Response> =>
      Response.json({
        locationId: product.locationId,
        menuId: getMockId("menu/main-menu"),
        locale: "en",
        currency: "GEL",
        foodTotalTetri: total,
        items: [invalidItem],
      })

    await assert.rejects(checkCartPrices([line], "en"))
  }
})

test("checkout matches the same item in different configurations even when priced lines are reordered", async (context) => {
  const originalFetch = globalThis.fetch
  context.after(() => {
    globalThis.fetch = originalFetch
  })
  const product = createTestModifierProduct()
  const options = product.modifierGroups[0].options
  const lines = options.map(({ id }) => ({ product, modifierOptionIds: [id], quantity: 1 }))
  globalThis.fetch = async (_input, init): Promise<Response> => {
    assert.deepEqual(
      JSON.parse(String(init?.body)).items,
      lines.map(({ modifierOptionIds }) => ({
        menuItemId: product.id,
        quantity: 1,
        modifierOptionIds,
      }))
    )
    const items = options.map((option, index) => ({
      menuItemId: product.id,
      itemName: product.name,
      quantity: 1,
      unitPriceTetri: 1200,
      modifiersTotalTetri: index * 550,
      lineTotalTetri: 1200 + index * 550,
      options: [{ optionId: option.id, optionName: option.name, priceDeltaTetri: index * 550 }],
    }))

    return Response.json({
      locationId: product.locationId,
      menuId: getMockId("menu/main-menu"),
      locale: "en",
      currency: "GEL",
      foodTotalTetri: 2950,
      items: items.reverse(),
    })
  }

  const checked = await checkCartPrices(lines, "en")
  assert.deepEqual(
    checked.map(({ modifierOptionIds }) => modifierOptionIds),
    lines.map(({ modifierOptionIds }) => modifierOptionIds)
  )
  assert.equal(checked[1].product.modifierGroups[0].options[1].priceDeltaTetri, 550)
})
