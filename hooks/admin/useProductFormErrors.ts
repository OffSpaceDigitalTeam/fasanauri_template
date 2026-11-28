"use client"

import type { FieldErrors, UseFormSetError, UseFormSetFocus } from "react-hook-form"

import { LOCALES } from "@/constants"
import { useCompany } from "@/hooks/admin/useCompany"
import { getProductIssueField } from "@/lib/admin/products/getProductIssueField"
import type { TLocalizedProductInput } from "@/types/admin/product"
import type { TLocale } from "@/types/locale"

interface IOptions {
  menuId: string
  language: TLocale
  setLanguage: (locale: TLocale) => void
  setError: UseFormSetError<TLocalizedProductInput>
  setFocus: UseFormSetFocus<TLocalizedProductInput>
}

interface IReturn {
  revealError: (validation: FieldErrors<TLocalizedProductInput>) => void
  revealServerErrors: () => void
}

export const useProductFormErrors = ({
  menuId,
  language,
  setLanguage,
  setError,
  setFocus,
}: IOptions): IReturn => {
  const { getError } = useCompany()

  const focusLanguage = (locale: TLocale): void => {
    setLanguage(locale)
    requestAnimationFrame(() => setFocus(`translations.${locale}.name`))
  }

  const revealError = (validation: FieldErrors<TLocalizedProductInput>): void => {
    const invalidLanguage = validation.translations?.[language]
      ? language
      : LOCALES.find((value) => validation.translations?.[value])

    if (invalidLanguage) {
      focusLanguage(invalidLanguage)
    } else if (validation.price) {
      setFocus("price")
    } else if (validation.categoryId) {
      setFocus("categoryId")
    }
  }

  const revealServerErrors = (): void => {
    const issues = getError(menuId)?.issues ?? []

    for (const issue of issues) {
      const field = getProductIssueField(issue.path)

      if (field) {
        setError(field, { type: "server", message: "apiValidation" })
      }
    }

    const invalidLanguage = LOCALES.find((entry) =>
      issues.some((issue) => issue.path.includes(`translations.${entry}.`))
    )

    if (invalidLanguage) {
      focusLanguage(invalidLanguage)
    }
  }

  return { revealError, revealServerErrors }
}
