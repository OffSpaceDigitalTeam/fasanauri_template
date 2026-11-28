import { createServerClient } from "@supabase/ssr"
import type { NextRequest, NextResponse } from "next/server"

export const refreshSession = async (
  request: NextRequest,
  response: NextResponse
): Promise<void> => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) {
    return
  }

  const { getSupabaseConfig } = await import("@/lib/admin/auth/getSupabaseConfig")
  const config = getSupabaseConfig()
  const client = createServerClient<Record<string, never>>(config.baseURL, config.token, {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(10000),
        }),
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (values, headers) => {
        values.forEach(({ name, value }) => request.cookies.set(name, value))
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        response.headers.set("x-middleware-request-cookie", request.headers.get("cookie") ?? "")
        const overrides = response.headers.get("x-middleware-override-headers")?.split(",") ?? []
        response.headers.set(
          "x-middleware-override-headers",
          [...new Set([...overrides, "cookie"])].join(",")
        )
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value))
      },
    },
  })

  await client.auth.getUser()
}
