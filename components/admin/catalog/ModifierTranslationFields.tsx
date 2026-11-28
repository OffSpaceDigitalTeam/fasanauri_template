import type { ReactElement } from "react"
import type { UseFormRegisterReturn } from "react-hook-form"
import { useTranslations } from "next-intl"

import { Input } from "@/components/ui/input"
import FormLanguageSelect from "@/components/admin/shared/FormLanguageSelect"
import type { TLocale } from "@/types/locale"

interface IProps {
  language: TLocale
  onLanguageChange: (language: TLocale) => void
  registerName: (locale: TLocale) => UseFormRegisterReturn
  invalid: (locale: TLocale) => boolean
}

const ModifierTranslationFields = ({
  language,
  onLanguageChange,
  registerName,
  invalid,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <div className="space-y-4">
      <FormLanguageSelect
        language={language}
        onLanguageChange={onLanguageChange}
      />
      <label className="block min-w-0 space-y-1.5 text-sm">
        <span>{t("name")}</span>
        <Input
          key={language}
          {...registerName(language)}
          lang={language}
          maxLength={200}
          aria-invalid={invalid(language)}
        />
        {invalid(language) && (
          <span
            role="alert"
            className="text-xs text-destructive"
          >
            {t("modifierNameRequired")}
          </span>
        )}
      </label>
    </div>
  )
}

export default ModifierTranslationFields
