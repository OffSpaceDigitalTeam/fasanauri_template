import createMiddleware from "next-intl/middleware"
import { hasLocale } from "next-intl"
import type { NextRequest, NextResponse } from "next/server"

import { adminRouting, routing } from "@/i18n/routing"
import { refreshSession } from "@/lib/admin/auth/refreshSession"

const handleStorefrontLocale = createMiddleware(routing)
const handleAdminLocale = createMiddleware(adminRouting)

const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const [, first, second] = request.nextUrl.pathname.split("/")
  const admin = first === "admin" || (hasLocale(routing.locales, first) && second === "admin")

  if (!admin) {
    return handleStorefrontLocale(request)
  }

  const response = handleAdminLocale(request)

  if (!response.headers.has("location")) {
    try {
      await refreshSession(request, response)
    } catch {
      // protected reads still verify identity if the refresh service is unavailable.
    }
  }

  response.headers.set("Cache-Control", "private, no-store, max-age=0")

  return response
}

export const config = { matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)" }

export default proxy
