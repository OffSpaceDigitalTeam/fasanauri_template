import assert from "node:assert/strict"
import { test } from "node:test"
import { NextRequest } from "next/server"

import proxy from "@/proxy"

test("first visits match supported browser languages including regional variants and preference order", async () => {
  for (const [language, expected] of [
    ["en-GB,en;q=0.9", "en"],
    ["ru-RU,ru;q=0.9,en;q=0.8", "ru"],
    ["ka-GE,ka;q=0.9", "ka"],
    ["de-DE,ru;q=0.8,en;q=0.5", "ru"],
    ["en;q=0.5,ru;q=0.9", "ru"],
    ["de-DE,de;q=0.9", "ka"],
    ["", "ka"],
  ]) {
    const response = await proxy(
      new NextRequest("https://menu.example/about?place=sample", {
        headers: { "accept-language": language },
      })
    )

    const destination = new URL(response.headers.get("location") ?? "")
    assert.equal(destination.pathname, `/${expected}/about`, language)
    assert.equal(destination.searchParams.get("place"), "sample")
  }
})

test("saved language choices take priority over browser preferences and explicit locale links take priority over both", async () => {
  const headers = { "accept-language": "ru-RU", cookie: "NEXT_LOCALE=en" }
  const returning = await proxy(new NextRequest("https://menu.example/", { headers }))
  assert.equal(new URL(returning.headers.get("location") ?? "").pathname, "/en")
  const explicit = await proxy(new NextRequest("https://menu.example/ka/privacy", { headers }))
  assert.equal(explicit.headers.get("location"), null)
  assert.equal(explicit.cookies.get("NEXT_LOCALE")?.value, "ka")
})
