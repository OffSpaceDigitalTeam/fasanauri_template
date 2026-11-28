import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { getSupabaseConfig } from "@/lib/admin/auth/getSupabaseConfig"
import type { SupabaseClient } from "@supabase/supabase-js"

export const createSupabaseServer = async (): Promise<SupabaseClient<Record<string, never>>> => {
  const config = getSupabaseConfig()
  const cookieStore = await cookies()

  return createServerClient<Record<string, never>>(config.baseURL, config.token, {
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
      getAll: () => cookieStore.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // server components cannot write cookies. proxy handles refresh before rendering.
        }
      },
    },
  })
}
