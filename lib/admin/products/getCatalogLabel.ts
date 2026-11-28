import { LOCALES } from "@/constants"
import type { TLocale } from "@/types/locale"

export const getCatalogLabel = (
  translations: Partial<Record<TLocale, string>>,
  locale: TLocale
): string | undefined => {
  const preferred = translations[locale]

  if (preferred?.trim()) {
    return preferred
  }

  return LOCALES.map((language) => translations[language]).find((label) => label?.trim())
}
