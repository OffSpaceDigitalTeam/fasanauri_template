import assert from "node:assert/strict"
import { test } from "node:test"
import { getPlaceHref } from "@/lib/navigation/getPlaceHref"

const places = [{ id: "first-location" }, { id: "cart-location" }]

test("checkout and continue shopping links follow the cart location even when browsing another branch", () => {
  const checkout = getPlaceHref("/checkout", "first-location", places, "cart-location")
  assert.deepEqual(checkout, { pathname: "/checkout", query: { place: "cart-location" } })
  assert.deepEqual(getPlaceHref("/", checkout.query!.place, places), {
    pathname: "/",
    query: { place: "cart-location" },
  })
})

test("normal navigation resolves an unknown branch and outage navigation preserves an explicit branch", () => {
  assert.equal(getPlaceHref("/terms", "unknown", places).query?.place, "first-location")
  assert.equal(getPlaceHref("/privacy", "cart-location", []).query?.place, "cart-location")
  assert.deepEqual(getPlaceHref("/", null, []), { pathname: "/", query: undefined })
})
