import { defineRouting } from "next-intl/routing"

import { DEFAULT_LOCALE, LOCALES } from "@/constants"

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
  localeDetection: true,
})

export const adminRouting = defineRouting({ ...routing, localePrefix: "as-needed" })
