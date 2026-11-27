"use client"

import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import ProductDialog from "@/components/features/menu/details/ProductDialog"
import ProductDialogSkeleton from "@/components/features/menu/details/ProductDialogSkeleton"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { useCart } from "@/hooks/cart/useCart"
import { useProductDetails } from "@/hooks/menu/useProductDetails"
import { getCartLineKey } from "@/lib/cart/getCartLineKey"
import type { IProductSummary } from "@/types/menu/menu"

interface IProps {
  id: string | null
  locationId: string
  active: boolean
  editing: boolean
  summary?: IProductSummary
  options: string
  returnOptions: string | null
  onAdded: () => void
}

const ProductModalBody = ({
  id,
  locationId,
  active,
  editing,
  summary,
  options,
  returnOptions,
  onAdded,
}: IProps): ReactElement => {
  const t = useTranslations("Menu")
  const locale = useLocale()
  const ready = useCart((state) => state.ready)
  const optionIds = options.split(",").filter(Boolean)
  const cartProduct = useCart(
    (state) =>
      state.lines.find(
        (line) =>
          line.product.id === id &&
          line.product.locationId === locationId &&
          line.product.locale === locale &&
          getCartLineKey(line) ===
            getCartLineKey({ product: line.product, modifierOptionIds: optionIds })
      )?.product
  )

  const { product, error } = useProductDetails(id, locationId, active)
  const preview =
    cartProduct ??
    (summary?.locationId === locationId && summary.locale === locale
      ? { ...summary, modifierGroups: [] }
      : null)

  const displayedProduct = product ?? preview

  if (!error && displayedProduct && ready) {
    return (
      <ProductDialog
        key={`${locationId}:${locale}:${displayedProduct.id}:${options}`}
        product={displayedProduct}
        active={active}
        editing={editing}
        detailsPending={!product}
        initialOptionIds={optionIds}
        returnOptionIds={returnOptions?.split(",").filter(Boolean)}
        onAdded={onAdded}
      />
    )
  }

  if (!error) {
    return <ProductDialogSkeleton summary={displayedProduct ?? undefined} />
  }

  return (
    <div
      className="min-h-32 space-y-2 p-6 pr-14"
      role="alert"
    >
      <DialogTitle>{t(error === 404 ? "productUnavailable" : "error")}</DialogTitle>
      {error === 404 && <DialogDescription>{t("productUnavailableDescription")}</DialogDescription>}
    </div>
  )
}

export default ProductModalBody
