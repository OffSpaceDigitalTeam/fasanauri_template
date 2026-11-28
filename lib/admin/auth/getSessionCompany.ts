import "server-only"
import { cache } from "react"
import { getAdminContext } from "@/api/server/admin/getAdminContext"
import { ApiError } from "@/api/admin/apiError"
import { mapCompany } from "@/lib/admin/company/mapCompany"
import type { ICompany } from "@/types/admin/company"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { getLocale } from "next-intl/server"
import { getPathname } from "@/i18n/adminNavigation"

// react cache only deduplicates within a server render, never across users.
export const getSessionCompany = cache(async (): Promise<ICompany | null> => {
  // allows the same production build to take its auth configuration at runtime.
  await connection()

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) {
    return null
  }

  try {
    const { restaurant, locations, menus, role } = await getAdminContext()

    return mapCompany({ id: restaurant.id, name: restaurant.displayName }, locations, menus, role)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null
    }

    const locale = await getLocale()
    const reason = error instanceof ApiError ? error.code : "apiUnavailable"
    redirect(getPathname({ locale, href: `/admin/access?reason=${encodeURIComponent(reason)}` }))
  }
})
