import assert from "node:assert/strict"
import { test } from "node:test"
import { z } from "zod"
import { createBackendClient } from "@/api/server/admin/createBackendClient"
import { ApiError } from "@/api/admin/apiError"

test("transport uses private uncached staff authorization and forbids redirects", async () => {
  const client = createBackendClient(
    "https://api.example.com",
    "staff-token",
    async (url, options) => {
      assert.equal(url, "https://api.example.com/v1/admin/restaurants/id/menus")
      assert.equal(options?.cache, "no-store")
      assert.equal(options?.redirect, "error")
      assert.equal(new Headers(options?.headers).get("Authorization"), "Bearer staff-token")
      assert.equal(options?.method, "PUT")
      assert.equal(options?.body, '{"visible":false}')

      return Response.json({ id: "real" })
    }
  )

  assert.deepEqual(
    await client("/admin/restaurants/id/menus", z.object({ id: z.string() }), "PUT", {
      visible: false,
    }),
    { id: "real" }
  )
})

test("errors preserve useful status/field issues but never expose server bodies or secrets", async () => {
  for (const [status, code] of [
    [400, "apiValidation"],
    [401, "apiUnauthorized"],
    [403, "apiForbidden"],
    [404, "apiNotFound"],
    [409, "apiConflict"],
    [500, "apiUnavailable"],
  ] as const) {
    const client = createBackendClient("https://api.example.com", "secret", async () =>
      Response.json({ message: "private database details" }, { status })
    )

    await assert.rejects(
      client("/restaurant", z.unknown()),
      (error: unknown) =>
        error instanceof ApiError && error.status === status && error.message === code
    )
  }

  const client = createBackendClient("https://api.example.com", "secret", async () =>
    Response.json(
      { issues: [{ path: "translations.en.name", message: "Required" }] },
      { status: 400 }
    )
  )

  await assert.rejects(
    client("/restaurant", z.unknown()),
    (error: unknown) =>
      error instanceof ApiError && error.issues[0]?.path === "translations.en.name"
  )
})

test("invalid responses and network errors fail without fixture fallback", async () => {
  const invalid = createBackendClient("https://api.example.com", "secret", async () =>
    Response.json({ wrong: true })
  )

  await assert.rejects(
    invalid("/restaurant", z.object({ id: z.string() })),
    (error: unknown) => error instanceof ApiError && error.code === "apiInvalidResponse"
  )
  const unavailable = createBackendClient("https://api.example.com", "secret", async () => {
    throw new Error("secret URL")
  })

  await assert.rejects(
    unavailable("/restaurant", z.unknown()),
    (error: unknown) => error instanceof ApiError && error.message === "apiUnavailable"
  )
})

test("only verified backend membership and role failures receive actionable permission codes", async () => {
  for (const [message, code] of [
    ["No active staff membership for this restaurant", "apiMembershipRequired"],
    ["Owner role required", "apiOwnerRequired"],
    ["private membership detail", "apiForbidden"],
  ] as const) {
    const client = createBackendClient("https://api.example.com", "staff", async () =>
      Response.json({ message }, { status: 403 })
    )

    await assert.rejects(
      client("/admin/restaurants/id", z.unknown()),
      (error: unknown) => error instanceof ApiError && error.status === 403 && error.code === code
    )
    await assert.rejects(
      client("/restaurant", z.unknown()),
      (error: unknown) => error instanceof ApiError && error.code === "apiForbidden"
    )
  }
})
