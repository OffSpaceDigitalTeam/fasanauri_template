import assert from "node:assert/strict"
import { test } from "node:test"
import { NextRequest } from "next/server"
import { LOCALES } from "@/constants"
import proxy from "@/proxy"
test("locale routing preserves catalog identifiers and does not invent a fixed location", async () => {
  const response = await proxy(
    new NextRequest("https://menu.example/?place=location-id&category=category-id", {
      headers: { "accept-language": "en" },
    })
  )

  const url = new URL(response.headers.get("location") ?? "")
  assert.equal(url.pathname, "/en")
  assert.equal(url.searchParams.get("place"), "location-id")

  for (const locale of LOCALES) {
    const localized = await proxy(new NextRequest(`https://menu.example/${locale}`))
    assert.equal(localized.headers.get("location"), null)
  }
})
