import type { TLocale } from "@/types/locale"

export const mapLocales = <T>(map: (locale: TLocale) => T): Record<TLocale, T> => ({
  ka: map("ka"),
  en: map("en"),
  ru: map("ru"),
})
