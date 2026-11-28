"use client"

import type { ReactElement } from "react"
import { Controller } from "react-hook-form"
import type { Control } from "react-hook-form"
import { useTranslations } from "next-intl"
import AvailabilitySwitch from "@/components/admin/catalog/AvailabilitySwitch"
import type { TLocalizedProductInput } from "@/types/admin/product"

const ProductAvailabilityToggle = ({
  control,
  disabled,
}: {
  control: Control<TLocalizedProductInput>
  disabled: boolean
}): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <Controller
      control={control}
      name="available"
      render={({ field }) => (
        <AvailabilitySwitch
          label={t("available")}
          hint={t("menuAvailabilityHint")}
          checked={field.value}
          disabled={disabled}
          controlRef={field.ref}
          onBlur={field.onBlur}
          onChange={field.onChange}
        />
      )}
    />
  )
}

export default ProductAvailabilityToggle
