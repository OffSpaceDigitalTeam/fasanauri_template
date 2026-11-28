"use server"

import { hasLocale } from "next-intl"
import { redirect } from "next/navigation"
import { createSupabaseServer } from "@/lib/admin/auth/createSupabaseServer"
import { getAdminContext } from "@/api/server/admin/getAdminContext"
import { ApiError } from "@/api/admin/apiError"
import { getPathname } from "@/i18n/adminNavigation"
import { adminRouting } from "@/i18n/routing"
import { loginSchema } from "@/schemas/admin/loginSchema"
import type { ILoginState } from "@/types/admin/auth"

export const signIn = async (
  locale: string,
  _state: ILoginState,
  formData: FormData
): Promise<ILoginState> => {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success || !hasLocale(adminRouting.locales, locale)) {
    return { error: "invalidCredentials" }
  }

  let companyID: string

  try {
    const supabase = await createSupabaseServer()
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data)

    if (error || !data.session) {
      return {
        error:
          error?.status === 429
            ? "apiRateLimit"
            : error && (error.status === 0 || (error.status ?? 0) >= 500)
              ? "apiUnavailable"
              : "invalidCredentials",
      }
    }

    try {
      const { restaurant } = await getAdminContext(data.session.access_token)
      companyID = restaurant.id
    } catch (accessError) {
      await supabase.auth.signOut({ scope: "local" })
      throw accessError
    }
  } catch (error) {
    return { error: error instanceof ApiError ? error.code : "apiUnavailable" }
  }

  redirect(getPathname({ locale, href: `/admin/${companyID}` }))
}
