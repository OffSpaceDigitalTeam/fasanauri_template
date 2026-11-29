"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { Controller, useForm } from "react-hook-form"
import type { FieldErrors } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useLocale, useTranslations } from "next-intl"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import NumericInput from "@/components/admin/shared/NumericInput"
import ModifierTranslationFields from "@/components/admin/catalog/ModifierTranslationFields"
import {
  labelTranslationsSchema,
  modifierGroupWriteSchema,
} from "@/schemas/admin/api/catalogSchema"
import { LOCALES } from "@/constants"
import { INTEGER_REGEX } from "@/constants/admin/validation"
import type { TLocale } from "@/types/locale"
import type { TModifierGroupWrite } from "@/types/admin/api/backend"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"

interface IProps {
  group?: IAdminModifierGroup
  pending: boolean
  onSave: (data: TModifierGroupWrite) => Promise<void>
  onCancel: () => void
}

const choice = z.string().regex(INTEGER_REGEX).transform(Number)

const formSchema = z
  .object({
    translations: labelTranslationsSchema,
    minSelections: choice,
    maxSelections: choice,
  })
  .pipe(modifierGroupWriteSchema)

type TForm = z.input<typeof formSchema>

const ModifierGroupForm = ({ group, pending, onSave, onCancel }: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const [language, setLanguage] = useState<TLocale>(locale)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TForm, unknown, TModifierGroupWrite>({
    resolver: zodResolver(formSchema),
    shouldFocusError: false,
    defaultValues: {
      translations: { ka: "", en: "", ru: "", ...group?.translations },
      minSelections: String(group?.minSelections ?? 0),
      maxSelections: String(group?.maxSelections ?? 1),
    },
  })

  const revealError = ({ translations }: FieldErrors<TForm>): void => {
    const invalidLanguage = LOCALES.find((entry) => translations?.[entry])

    if (invalidLanguage) {
      setLanguage(invalidLanguage)
    }
  }

  const selectionFields: Array<"minSelections" | "maxSelections"> = group
    ? ["minSelections", "maxSelections"]
    : ["maxSelections"]

  return (
    <form
      onSubmit={handleSubmit(onSave, revealError)}
      noValidate
      className="space-y-4"
    >
      <fieldset
        disabled={pending || isSubmitting}
        className="space-y-4"
      >
        <ModifierTranslationFields
          language={language}
          onLanguageChange={setLanguage}
          registerName={(locale) => register(`translations.${locale}`)}
          invalid={(locale) => Boolean(errors.translations?.[locale])}
        />
        <div className="grid grid-cols-2 gap-3">
          {selectionFields.map((name) => (
            <label
              key={name}
              className="space-y-1.5 text-sm"
            >
              <span>{t(name === "minSelections" ? "modifierMin" : "modifierMax")}</span>
              <Controller
                name={name}
                control={control}
                render={({ field }) => (
                  <NumericInput
                    {...field}
                    inputMode="numeric"
                    aria-invalid={Boolean(errors[name])}
                  />
                )}
              />
            </label>
          ))}
        </div>
        {(errors.minSelections || errors.maxSelections) && (
          <p
            role="alert"
            className="text-xs text-destructive"
          >
            {t("modifierLimitsInvalid")}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          {t(group ? "modificationDefaultHint" : "modificationCreateHint")}
        </p>
      </fieldset>
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={pending}
          loading={isSubmitting}
        >
          {t("saveChanges")}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending || isSubmitting}
          onClick={onCancel}
        >
          {t("cancel")}
        </Button>
      </div>
    </form>
  )
}

export default ModifierGroupForm
