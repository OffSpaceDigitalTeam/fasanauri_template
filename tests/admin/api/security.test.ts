import assert from "node:assert/strict"
import { test } from "node:test"
import { assertSameOrigin } from "@/api/server/admin/assertSameOrigin"
import { readJsonBody } from "@/api/server/admin/readJsonBody"
import { parseApiConfig } from "@/api/server/admin/parseApiConfig"
import { ApiError } from "@/api/admin/apiError"

test("same-origin JSON mutations reject missing, null, foreign, and cross-site origins", () => {
  const request = (origin?: string, site = "same-origin", type = "application/json"): Request =>
    new Request("https://admin.example.com/api/admin", {
      method: "POST",
      headers: { ...(origin ? { origin } : {}), "sec-fetch-site": site, "content-type": type },
    })

  assert.doesNotThrow(() => assertSameOrigin(request("https://admin.example.com")))

  for (const origin of [
    undefined,
    "null",
    "https://evil.example.com",
    "https://admin.example.com.evil.test",
  ]) {
    assert.throws(() => assertSameOrigin(request(origin)))
  }

  assert.throws(() => assertSameOrigin(request("https://admin.example.com", "cross-site")))
  assert.throws(() =>
    assertSameOrigin(request("https://admin.example.com", "same-origin", "text/plain"))
  )
})

test("request body is byte-bounded, rejects invalid JSON and accepts valid input", async () => {
  const request = (body: string): Request =>
    new Request("https://admin.example.com/api/admin", { method: "POST", body })

  assert.deepEqual(await readJsonBody(request('{"visible":false}')), { visible: false })
  await assert.rejects(readJsonBody(request("{")))
  await assert.rejects(
    readJsonBody(request(String.fromCodePoint(0x1f600).repeat(20000))),
    (error: unknown) => error instanceof ApiError && error.status === 413
  )
})

test("configuration rejects remote HTTP, embedded credentials and ambiguous base URLs", () => {
  for (const base of [
    undefined,
    "not a url",
    "http://remote.example.com",
    "https://user:pass@example.com",
    "https://example.com/v1",
    "https://example.com/?token=secret",
    "https://example.com/#token",
  ]) {
    assert.throws(() => parseApiConfig(base, "token"))
  }

  assert.throws(() => parseApiConfig("https://api.example.com", undefined))
  assert.equal(
    parseApiConfig("https://api.example.com", "token").baseURL,
    "https://api.example.com"
  )
  assert.equal(parseApiConfig("http://127.0.0.1:5000", "token").baseURL, "http://127.0.0.1:5000")
})
