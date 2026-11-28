"use server"

import { cookies } from "next/headers"
import { hasLocale } from "next-intl"
import { redirect } from "next/navigation"
import { createSupabaseServer } from "@/lib/admin/auth/createSupabaseServer"
import { getPathname } from "@/i18n/adminNavigation"
import { adminRouting } from "@/i18n/routing"

export const signOut = async (locale: string): Promise<never> => {
  try {
    const supabase = await createSupabaseServer()
    await supabase.auth.signOut({ scope: "local" })
  } catch {
    // local credentials must still be removed if auth is unavailable.
  } finally {
    const store = await cookies()
    store
      .getAll()
      .filter(({ name }) => name.startsWith("sb-") || name === "restaurant-admin-session")
      .forEach(({ name }) => store.delete(name))
  }

  const language = hasLocale(adminRouting.locales, locale) ? locale : adminRouting.defaultLocale
  redirect(getPathname({ locale: language, href: "/admin" }))
}
