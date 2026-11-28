import type { ReactElement } from "react"
import { Controller } from "react-hook-form"
import type { Control } from "react-hook-form"
import { useLocale, useTranslations } from "next-intl"

import CurrencyInput from "@/components/admin/shared/CurrencyInput"
import { Label } from "@/components/ui/label"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import { formatPrice } from "@/lib/formatPrice"
import type { TLocalizedProductInput } from "@/types/admin/product"

type TProps = { control: Control<TLocalizedProductInput>; error?: string } | { priceTetri: number }

const ProductPriceField = (props: TProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()

  if ("priceTetri" in props) {
    return (
      <p
        data-admin-product-price
        className="text-lg font-semibold tabular-nums"
      >
        {formatPrice(props.priceTetri, locale)}
      </p>
    )
  }

  const { control, error } = props

  return (
    <div
      data-admin-product-price
      className="grid max-w-56 min-w-0 flex-1 gap-2"
    >
      <Label
        htmlFor="product-price"
        className="sr-only"
      >
        {t("price")}
      </Label>
      <Controller
        control={control}
        name="price"
        render={({ field }) => (
          <CurrencyInput
            {...field}
            id="product-price"
            autoComplete="off"
            className="min-h-11"
            placeholder="0.00"
            hint={t("priceHint")}
            error={error ? t(getAdminMessageKey(error, "invalidPrice")) : undefined}
          />
        )}
      />
    </div>
  )
}

export default ProductPriceField
