import { LOCALES } from "@/constants"
import type { TLocalizedProductInput } from "@/types/admin/product"
import type { FieldPath } from "react-hook-form"

const translationFields = LOCALES.flatMap<FieldPath<TLocalizedProductInput>>((locale) => [
  `translations.${locale}.name`,
  `translations.${locale}.description`,
])

export const getProductIssueField = (path: string): FieldPath<TLocalizedProductInput> | null => {
  const field = path.replace(/^data\./, "")

  if (field === "priceMinor") {
    return "price"
  }

  if (field === "categoryId" || field === "available") {
    return field
  }

  return translationFields.find((translationField) => translationField === field) ?? null
}
