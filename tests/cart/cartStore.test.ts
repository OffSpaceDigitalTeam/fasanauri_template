import assert from "node:assert/strict"
import { test } from "node:test"
import { createCartStore } from "@/lib/cart/createCartStore"
import { getCartStore } from "@/lib/cart/getCartStore"
import { saveProductOrder } from "@/lib/cart/saveProductOrder"
import { createTestProduct } from "@/tests/fixtures/createTestProduct"
import { createTestModifierProduct } from "@/tests/fixtures/createTestModifierProduct"
import { MAX_CART_LINES } from "@/constants"
const product = createTestProduct()
const modified = createTestModifierProduct()
const [regular, large] = modified.modifierGroups[0].options.map((option) => option.id)

test("a full cart rejects new selections but retains edits to existing selections", () => {
  const store = createCartStore()
  store.getState().hydrate()

  for (let index = 0; index <= MAX_CART_LINES; index += 1) {
    store
      .getState()
      .addItem({ product: { ...product, id: `item-${index}` }, modifierOptionIds: [], quantity: 1 })
  }

  assert.equal(store.getState().lines.length, MAX_CART_LINES)
  store.getState().setQuantity("item-0", [], 2)
  assert.equal(store.getState().count, MAX_CART_LINES + 1)
})

test("cart additions merge matching selections and cap quantities", () => {
  const store = createCartStore()
  store.getState().hydrate()
  store.getState().addItem({ product, modifierOptionIds: [], quantity: 2 })
  store.getState().addItem({ product, modifierOptionIds: [], quantity: 200 })
  assert.equal(store.getState().lines.length, 1)
  assert.equal(store.getState().count, 99)
  assert.equal(store.getState().totalMinor, 99 * product.priceTetri)
  store.getState().setQuantity(product.id, [], 1)
  assert.equal(store.getState().totalMinor, product.priceTetri)
})
test("modifier combinations remain independently editable with absolute quantities", () => {
  const store = createCartStore()
  store.getState().hydrate()
  saveProductOrder(store.getState(), {
    product: modified,
    modifierOptionIds: [regular],
    quantity: 2,
  })
  saveProductOrder(store.getState(), { product: modified, modifierOptionIds: [large], quantity: 3 })
  assert.deepEqual(
    saveProductOrder(
      store.getState(),
      { product: modified, modifierOptionIds: [regular], quantity: 4 },
      [regular]
    ),
    { action: "updateOrder", quantityDelta: 2, optionsChanged: false }
  )
  assert.equal(store.getState().lines.length, 2)
  assert.equal(store.getState().count, 7)
  assert.equal(store.getState().totalMinor, 4 * 1200 + 3 * 1500)
  assert.deepEqual(
    saveProductOrder(
      store.getState(),
      { product: modified, modifierOptionIds: [regular], quantity: 3 },
      [regular]
    ),
    { action: "updateOrder", quantityDelta: -1, optionsChanged: false }
  )
  assert.deepEqual(
    saveProductOrder(
      store.getState(),
      { product: modified, modifierOptionIds: [regular], quantity: 0 },
      [regular]
    ),
    { action: "removeFromOrder" }
  )
  assert.deepEqual(
    store.getState().lines.map((line) => line.modifierOptionIds),
    [[large]]
  )
})

test("adding a matching version merges it and editing a different version moves only its own line", () => {
  const store = createCartStore()
  store.getState().hydrate()
  const glass = { product: modified, modifierOptionIds: [regular], quantity: 2 }
  const largeOption = { product: modified, modifierOptionIds: [large], quantity: 1 }
  assert.deepEqual(saveProductOrder(store.getState(), glass), { action: "addToCart", quantity: 2 })
  assert.deepEqual(saveProductOrder(store.getState(), glass), { action: "addToCart", quantity: 2 })
  assert.deepEqual(saveProductOrder(store.getState(), largeOption), {
    action: "addToCart",
    quantity: 1,
  })
  assert.deepEqual(
    store.getState().lines.map(({ quantity }) => quantity),
    [4, 1]
  )
  assert.deepEqual(saveProductOrder(store.getState(), { ...largeOption, quantity: 4 }, [regular]), {
    action: "updateOrder",
    quantityDelta: 0,
    optionsChanged: true,
  })
  assert.deepEqual(store.getState().lines, [{ ...largeOption, quantity: 5 }])
  assert.equal(store.getState().totalMinor, 5 * 1500)
  assert.equal(saveProductOrder(store.getState(), glass, [regular]), null)
})

test("submitted order details preserve the quantities and selected options of both variants", () => {
  const store = createCartStore()
  store.getState().hydrate()
  saveProductOrder(store.getState(), {
    product: modified,
    modifierOptionIds: [regular],
    quantity: 2,
  })
  saveProductOrder(store.getState(), { product: modified, modifierOptionIds: [large], quantity: 1 })

  assert.equal(store.getState().submitDemoOrder(), true)
  assert.deepEqual(
    store.getState().pendingOrders[0].lines.map(({ modifierOptionIds, quantity }) => ({
      modifierOptionIds,
      quantity,
    })),
    [
      { modifierOptionIds: [regular], quantity: 2 },
      { modifierOptionIds: [large], quantity: 1 },
    ]
  )
})

test("an edit that would exceed the matching variant quantity cap preserves both existing lines", () => {
  const store = createCartStore()
  store.getState().hydrate()
  const source = { product: modified, modifierOptionIds: [regular], quantity: 99 }
  const target = { product: modified, modifierOptionIds: [large], quantity: 1 }
  saveProductOrder(store.getState(), source)
  saveProductOrder(store.getState(), target)
  assert.equal(saveProductOrder(store.getState(), { ...target, quantity: 99 }, [regular]), null)
  assert.deepEqual(store.getState().lines, [source, target])
})
test("invalid options and quantities do not enter the cart and locations cannot mix", () => {
  const store = createCartStore()
  store.getState().hydrate()

  for (const modifierOptionIds of [[], [regular, large], ["unknown"], [regular, regular]]) {
    store.getState().addItem({ product: modified, modifierOptionIds, quantity: 1 })
  }

  for (const quantity of [Number.NaN, -1, Number.POSITIVE_INFINITY]) {
    store.getState().addItem({ product, modifierOptionIds: [], quantity })
  }

  assert.deepEqual(store.getState().lines, [])
  store.getState().addItem({ product, modifierOptionIds: [], quantity: 1 })
  store.getState().addItem({
    product: { ...product, locationId: "00000000-0000-4000-8000-000000000099" },
    modifierOptionIds: [],
    quantity: 1,
  })
  assert.equal(store.getState().count, 1)
  store.getState().setQuantity(product.id, [], Number.POSITIVE_INFINITY)
  assert.equal(store.getState().count, 1)
})
test("server consumers are isolated and initial snapshots never contain a cart", () => {
  const first = getCartStore()
  const second = getCartStore()
  first.getState().hydrate()
  first.getState().addItem({ product, modifierOptionIds: [], quantity: 2 })
  assert.notEqual(first, second)
  assert.equal(second.getState().ready, false)
  assert.deepEqual(first.getInitialState().lines, [])
})
test("browser consumers share one store and opening a product preserves filters and location", (context) => {
  const location = { href: "https://menu.example/en?search=dish" }
  const history = {
    pushState: (_state: unknown, _title: string, url: URL): void => {
      location.href = url.href
    },
  }

  Object.defineProperty(globalThis, "window", { configurable: true, value: { location, history } })
  context.after(() => Reflect.deleteProperty(globalThis, "window"))
  const store = getCartStore()
  assert.equal(getCartStore(), store)
  store.getState().setCartOpen(true)
  store.getState().openProduct({ product: modified, modifierOptionIds: [large], quantity: 1 })
  const url = new URL(location.href)
  assert.equal(store.getState().cartOpen, true)
  assert.equal(url.searchParams.get("search"), "dish")
  assert.equal(url.searchParams.get("place"), product.locationId)
  assert.equal(url.searchParams.get("options"), large)
})
