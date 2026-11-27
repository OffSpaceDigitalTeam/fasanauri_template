import assert from "node:assert/strict"
import { test } from "node:test"

import { LOCALES } from "@/constants"
import { getProductShareURL } from "@/lib/menu/getProductShareURL"
import { updateProductDialogURL } from "@/lib/menu/updateProductDialogURL"
import { createTestProduct } from "@/tests/fixtures/createTestProduct"

const product = createTestProduct()

test("shared product links retain language, identity, and a place that serves the product", () => {
  for (const locale of LOCALES) {
    const url = new URL(getProductShareURL("https://menu.example", locale, product))
    assert.equal(url.origin, "https://menu.example")
    assert.equal(url.pathname, `/${locale}`)
    assert.equal(url.searchParams.get("product"), product.id)
    assert.equal(url.searchParams.get("place"), product.locationId)
    assert.equal(url.searchParams.has("search"), false)
  }
})

test("sharing from checkout uses the localized menu and never includes contact or checkout parameters", () => {
  const source = new URL("https://menu.example/ru/checkout?name=private&product=old")
  const shared = new URL(getProductShareURL(source.origin, "ru", product))
  assert.equal(shared.pathname, "/ru")
  assert.deepEqual([...shared.searchParams.keys()].sort(), ["place", "product"])
  assert.equal(shared.searchParams.get("product"), product.id)
})

test("opening details preserves the current route and filters; closing uses Back or cleans a direct link", (context) => {
  const location = { href: "https://menu.example/en?place=dolidze&search=salad&cursor=12" }
  let backCount = 0
  let pushCount = 0
  const initialState: unknown = null
  const history = {
    state: initialState,
    pushState: (state: unknown, _title: string, url: URL): void => {
      pushCount += 1
      history.state = state
      location.href = url.href
    },
    replaceState: (state: unknown, _title: string, url: URL): void => {
      history.state = state
      location.href = url.href
    },
    back: (): void => {
      backCount += 1
    },
  }

  Object.defineProperty(globalThis, "window", { configurable: true, value: { history, location } })
  context.after(() => {
    Reflect.deleteProperty(globalThis, "window")
  })
  updateProductDialogURL(product.id, ["option-id"], undefined, { editing: true })
  const opened = new URL(location.href)
  assert.equal(opened.pathname, "/en")
  assert.equal(opened.searchParams.get("search"), "salad")
  assert.equal(opened.searchParams.get("cursor"), "12")
  assert.equal(opened.searchParams.get("product"), product.id)
  assert.equal(opened.searchParams.get("options"), "option-id")
  assert.equal(opened.searchParams.get("edit"), "1")
  updateProductDialogURL(product.id, ["new-option"], undefined, { returnOptionIds: ["option-id"] })
  const added = new URL(location.href)
  assert.equal(added.searchParams.get("options"), "new-option")
  assert.equal(added.searchParams.has("edit"), false)
  assert.equal(added.searchParams.get("returnOptions"), "option-id")
  assert.equal(added.searchParams.get("search"), "salad")
  updateProductDialogURL(
    product.id,
    added.searchParams.get("returnOptions")?.split(","),
    undefined,
    {
      editing: true,
    }
  )
  const returned = new URL(location.href)
  assert.equal(returned.searchParams.get("edit"), "1")
  assert.equal(returned.searchParams.get("options"), "option-id")
  assert.equal(returned.searchParams.has("returnOptions"), false)
  updateProductDialogURL(product.id, ["new-option"], undefined, { returnOptionIds: [] })
  const withoutStartingOptions = new URL(location.href)
  assert.equal(withoutStartingOptions.searchParams.get("returnOptions"), "")
  updateProductDialogURL("another-product")
  const replaced = new URL(location.href)
  assert.equal(pushCount, 1)
  assert.equal(replaced.searchParams.get("product"), "another-product")
  assert.equal(replaced.searchParams.has("options"), false)
  assert.equal(replaced.searchParams.has("edit"), false)
  assert.equal(replaced.searchParams.has("returnOptions"), false)
  assert.equal(replaced.searchParams.get("search"), "salad")
  updateProductDialogURL(null)
  assert.equal(backCount, 1)
  history.state = null
  updateProductDialogURL(product.id, ["new-option"], undefined, { returnOptionIds: ["option-id"] })
  assert.equal(pushCount, 1)
  updateProductDialogURL(null)
  const closed = new URL(location.href)
  assert.equal(closed.searchParams.has("product"), false)
  assert.equal(closed.searchParams.has("options"), false)
  assert.equal(closed.searchParams.has("returnOptions"), false)
  assert.equal(closed.searchParams.get("search"), "salad")
})
