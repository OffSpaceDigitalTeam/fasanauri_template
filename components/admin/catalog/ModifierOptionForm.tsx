"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { Controller, useForm } from "react-hook-form"
import type { FieldErrors } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useLocale, useTranslations } from "next-intl"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import CurrencyInput from "@/components/admin/shared/CurrencyInput"
import NumericInput from "@/components/admin/shared/NumericInput"
import ModifierTranslationFields from "@/components/admin/catalog/ModifierTranslationFields"
import { modifierOptionWriteSchema } from "@/schemas/admin/api/catalogSchema"
import { INTEGER_REGEX, MAX_PRICE_TETRI, PRICE_REGEX } from "@/constants/admin/validation"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import { LOCALES } from "@/constants"
import type { TLocale } from "@/types/locale"
import type { TModifierOption, TModifierOptionWrite } from "@/types/admin/api/backend"

interface IProps {
  option?: TModifierOption
  nextSortOrder: number
  pending: boolean
  saveDisabled: boolean
  onSave: (data: TModifierOptionWrite) => Promise<void>
  onCancel: () => void
}

const formSchema = modifierOptionWriteSchema.omit({ priceDeltaTetri: true }).extend({
  sortOrder: z
    .string()
    .regex(INTEGER_REGEX)
    .transform(Number)
    .pipe(modifierOptionWriteSchema.shape.sortOrder),
  price: z
    .string()
    .trim()
    .regex(PRICE_REGEX, "invalidPrice")
    .refine((value) => Number(value) <= MAX_PRICE_TETRI / 100, "priceTooHigh"),
})

const ModifierOptionForm = ({
  option,
  nextSortOrder,
  pending,
  saveDisabled,
  onSave,
  onCancel,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const [language, setLanguage] = useState<TLocale>(locale)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof formSchema>, unknown, z.output<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    shouldFocusError: false,
    defaultValues: {
      translations: { ka: "", en: "", ru: "", ...option?.translations },
      price: ((option?.priceDeltaTetri ?? 0) / 100).toFixed(2),
      sortOrder: String(option?.sortOrder ?? nextSortOrder),
      available: option?.available ?? true,
    },
  })

  const save = async ({ price, ...data }: z.infer<typeof formSchema>): Promise<void> => {
    await onSave({ ...data, priceDeltaTetri: Math.round(Number(price) * 100) })
  }

  const revealError = ({ translations }: FieldErrors<z.input<typeof formSchema>>): void => {
    const invalidLanguage = LOCALES.find((entry) => translations?.[entry])

    if (invalidLanguage) {
      setLanguage(invalidLanguage)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(save, revealError)}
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
          <div className="space-y-1.5 text-sm">
            <Label htmlFor="modifier-price">{t("modifierExtraPrice")}</Label>
            <Controller
              name="price"
              control={control}
              render={({ field }) => (
                <CurrencyInput
                  {...field}
                  id="modifier-price"
                  error={
                    errors.price?.message
                      ? t(getAdminMessageKey(errors.price.message, "invalidPrice"))
                      : undefined
                  }
                />
              )}
            />
          </div>
          <label className="space-y-1.5 text-sm">
            <span>{t("modifierPosition")}</span>
            <Controller
              name="sortOrder"
              control={control}
              render={({ field }) => (
                <NumericInput
                  {...field}
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.sortOrder)}
                />
              )}
            />
            {errors.sortOrder && (
              <span
                role="alert"
                className="text-xs text-destructive"
              >
                {t("apiValidation")}
              </span>
            )}
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            {...register("available")}
            className="size-4 accent-primary"
          />
          {t("available")}
        </label>
      </fieldset>
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={pending || saveDisabled}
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

export default ModifierOptionForm
