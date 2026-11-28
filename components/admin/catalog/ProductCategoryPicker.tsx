"use client"

import { useId, useState } from "react"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useController } from "react-hook-form"
import type { Control } from "react-hook-form"

import ProductSearch from "@/components/admin/catalog/ProductSearch"
import type { ICategory } from "@/types/admin/category"
import type { TLocalizedProductInput } from "@/types/admin/product"

interface IProps {
  control: Control<TLocalizedProductInput>
  categories: ICategory[]
  disabled: boolean
}

const ProductCategoryPicker = ({ control, categories, disabled }: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()

  const errorId = useId()
  const [query, setQuery] = useState("")
  const { field, fieldState } = useController({ control, name: "categoryId" })

  const search = query.trim().normalize("NFKC").toLocaleLowerCase(locale)
  const matches = categories.filter(({ name }) =>
    name.normalize("NFKC").toLocaleLowerCase(locale).includes(search)
  )

  const focusCategory = matches.find(({ id }) => id === field.value)?.id ?? matches[0]?.id

  return (
    <fieldset
      disabled={disabled}
      aria-invalid={fieldState.invalid}
      aria-describedby={fieldState.invalid ? errorId : undefined}
      className="min-w-0 space-y-2"
    >
      <legend className="mb-2 text-sm font-medium">{t("category")}</legend>
      <ProductSearch
        query={query}
        onSearch={setQuery}
        categories
        inputProps={{
          ref: focusCategory ? undefined : field.ref,
          autoComplete: "off",
          maxLength: undefined,
        }}
      />
      <div className="grid grid-cols-3 gap-2 p-1">
        {matches.map(({ id, name }) => (
          <label
            key={id}
            className="relative min-w-0"
          >
            <input
              ref={id === focusCategory ? field.ref : undefined}
              className="peer sr-only"
              type="radio"
              name={field.name}
              value={id}
              checked={field.value === id}
              onBlur={field.onBlur}
              onChange={() => field.onChange(id)}
            />
            <span className="flex h-full min-h-11 cursor-pointer items-center justify-center rounded-lg border bg-card px-2 py-2 text-center text-xs leading-4 font-medium wrap-anywhere transition-colors hover:bg-muted peer-checked:border-primary peer-checked:bg-secondary peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-disabled:pointer-events-none sm:text-sm">
              {name}
            </span>
          </label>
        ))}
        {!matches.length && (
          <p
            role="status"
            className="col-span-3 px-1 text-sm text-muted-foreground"
          >
            {t("noMatchingCategories")}
          </p>
        )}
      </div>
      {fieldState.invalid && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-destructive"
        >
          {t("invalidCategory")}
        </p>
      )}
    </fieldset>
  )
}

export default ProductCategoryPicker
