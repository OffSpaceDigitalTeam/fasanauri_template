import assert from "node:assert/strict"
import { test } from "node:test"
import { CART_STORAGE_KEY } from "@/constants"
import { createCartStore } from "@/lib/cart/createCartStore"
import { createTestProduct } from "@/tests/fixtures/createTestProduct"
const line = { product: createTestProduct(), modifierOptionIds: [], quantity: 2 }
test("storage is deferred until hydration and valid duplicate selections merge", () => {
  let reads = 0
  let saved = JSON.stringify([line, { ...line, quantity: 3 }])
  const store = createCartStore(() => ({
    getItem: (key) => {
      assert.equal(key, CART_STORAGE_KEY)
      reads += 1

      return saved
    },
    setItem: (_key, value) => {
      saved = value
    },
  }))

  assert.equal(reads, 0)
  store.getState().addItem(line)
  assert.deepEqual(store.getState().lines, [])
  store.getState().hydrate()
  assert.equal(store.getState().count, 5)
  assert.equal(store.getState().totalMinor, 6000)
  store.getState().hydrate()
  assert.equal(reads, 1)
  store.getState().setQuantity(line.product.id, [], 4)
  assert.equal(JSON.parse(saved)[0].quantity, 4)
  store.getState().clearCart()
  assert.deepEqual(JSON.parse(saved), [])
})
test("invalid storage resets without guessing missing product fields or selections", () => {
  for (const saved of [
    "not JSON",
    JSON.stringify([{ ...line, quantity: -1 }]),
    JSON.stringify([{ ...line, modifierOptionIds: ["unknown"] }]),
    JSON.stringify([{ ...line, product: { ...line.product, priceTetri: undefined } }]),
    JSON.stringify([
      { ...line, product: { ...line.product, imageURL: "https://example.com/tracking" } },
    ]),
  ]) {
    const store = createCartStore(() => ({ getItem: () => saved, setItem: () => {} }))
    store.getState().hydrate()
    assert.equal(store.getState().ready, true)
    assert.deepEqual(store.getState().lines, [])
    store.getState().addItem(line)
    assert.equal(store.getState().count, 2)
  }
})
test("blocked storage allows memory operations and new stores restore only cart selections", () => {
  const unavailable = createCartStore(() => {
    throw new Error("Storage blocked")
  })

  unavailable.getState().hydrate()
  unavailable.getState().addItem(line)
  assert.equal(unavailable.getState().count, 2)
  let saved: string | null = null
  const storage = {
    getItem: (): string | null => saved,
    setItem: (_key: string, value: string): void => {
      saved = value
    },
  }

  const first = createCartStore(() => storage)
  first.getState().hydrate()
  first.getState().addItem(line)
  first.getState().setCartOpen(true)
  const restored = createCartStore(() => storage)
  restored.getState().hydrate()
  assert.deepEqual(restored.getState().lines, [line])
  assert.equal(restored.getState().cartOpen, false)
})

test("restored product photos must match the product's R2 key", () => {
  const imageKey = `sample-dish-${line.product.id}.webp`
  const imageURL = `https://pub-abc123.r2.dev/${imageKey}`
  const saved = { ...line, product: { ...line.product, imageKey, imageURL } }
  const restore = (imageURL: string) => {
    const store = createCartStore(() => ({
      getItem: () => JSON.stringify([{ ...saved, product: { ...saved.product, imageURL } }]),
      setItem: () => {},
    }))

    store.getState().hydrate()

    return store.getState().lines
  }

  assert.deepEqual(restore(imageURL), [saved])
  assert.deepEqual(restore("https://pub-abc123.r2.dev/different.webp"), [])
})
