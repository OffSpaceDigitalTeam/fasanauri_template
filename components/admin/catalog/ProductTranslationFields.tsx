"use client"

import type { ReactElement } from "react"
import type { FieldErrors, UseFormRegister } from "react-hook-form"
import { useTranslations } from "next-intl"
import FormLanguageSelect from "@/components/admin/shared/FormLanguageSelect"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import type { TLocale } from "@/types/locale"
import type { TLocalizedProductInput } from "@/types/admin/product"

interface IProps {
  language: TLocale
  onLanguageChange: (language: TLocale) => void
  register: UseFormRegister<TLocalizedProductInput>
  errors: FieldErrors<TLocalizedProductInput>
}

const ProductTranslationFields = ({
  language,
  onLanguageChange,
  register,
  errors,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const error = errors.translations?.[language]

  return (
    <div className="space-y-5">
      <FormLanguageSelect
        language={language}
        onLanguageChange={onLanguageChange}
      />
      <div
        className="space-y-2"
        lang={language}
      >
        <Label htmlFor="product-name">{t("name")}</Label>
        <Input
          id="product-name"
          key={`${language}-name`}
          {...register(`translations.${language}.name`)}
          className="min-h-11"
          aria-invalid={Boolean(error?.name)}
          aria-describedby="name-error"
        />
        {error?.name?.message && (
          <p
            id="name-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {t(getAdminMessageKey(error.name.message, "apiValidation"))}
          </p>
        )}
      </div>
      <div
        className="space-y-2"
        lang={language}
      >
        <Label htmlFor="product-description">{t("description")}</Label>
        <Textarea
          id="product-description"
          key={`${language}-description`}
          {...register(`translations.${language}.description`)}
          className="min-h-28 resize-none"
          aria-invalid={Boolean(error?.description)}
          aria-describedby="description-error"
        />
        {error?.description?.message && (
          <p
            id="description-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {t(getAdminMessageKey(error.description.message, "apiValidation"))}
          </p>
        )}
      </div>
    </div>
  )
}

export default ProductTranslationFields
