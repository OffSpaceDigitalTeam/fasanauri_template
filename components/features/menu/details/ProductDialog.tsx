"use client"

import type { ReactElement } from "react"

import { useLocale, useTranslations } from "next-intl"

import { MAX_CART_QUANTITY, SHOW_SHARE_BUTTON } from "@/constants"
import ProductDialogActions from "@/components/features/menu/details/ProductDialogActions"
import ProductModifierGroup from "@/components/features/menu/details/ProductModifierGroup"
import ProductOptionsSkeleton from "@/components/features/menu/details/ProductOptionsSkeleton"
import ImageViewer from "@/components/shared/media/ImageViewer"
import CardImage from "@/components/shared/media/CardImage"
import ProductShare from "@/components/features/menu/sharing/ProductShare"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useCart } from "@/hooks/cart/useCart"
import { useProductOrder } from "@/hooks/menu/useProductOrder"
import { formatPrice } from "@/lib/formatPrice"
import { updateProductDialogURL } from "@/lib/menu/updateProductDialogURL"
import type { IProduct } from "@/types/menu/menu"

interface IProps {
  product: IProduct
  active: boolean
  editing: boolean
  detailsPending: boolean
  onAdded: () => void
  initialOptionIds?: string[]
  returnOptionIds?: string[]
}

const ProductDialog = ({
  product,
  active,
  editing,
  detailsPending,
  onAdded,
  initialOptionIds = [],
  returnOptionIds,
}: IProps): ReactElement => {
  const locale = useLocale()
  const t = useTranslations("Menu")
  const clearCart = useCart((state) => state.clearCart)
  const order = useProductOrder({
    product,
    active,
    editing,
    startEmpty: returnOptionIds !== undefined,
    detailsPending,
    initialOptionIds,
    onAdded,
  })

  const {
    optionIds,
    cartOptionIds,
    priceTetri,
    differentLocation,
    lineLimitReached,
    quantityLimitReached,
    changeOptions,
  } = order

  const description = product.description?.trim()
  const canCustomizeAnother =
    cartOptionIds !== undefined &&
    !detailsPending &&
    product.modifierGroups.some((group) => group.maxSelections > 0 && group.options.length > 0)

  const changeDraft = (): void =>
    updateProductDialogURL(product.id, returnOptionIds ?? [], product.locationId, {
      editing: returnOptionIds !== undefined,
      returnOptionIds: returnOptionIds === undefined ? cartOptionIds : undefined,
    })

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[calc(var(--radius-xl)-1px)]">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <ImageViewer
            imageURL={product.imageURL}
            alt={t("placeholderImage", { title: product.name })}
            title={product.name}
            className="relative block h-(--product-image-height) w-full shrink-0 overflow-hidden bg-muted"
          >
            <CardImage
              imageURL={product.imageURL}
              alt={t("placeholderImage", { title: product.name })}
              eager
              sizes="(max-width: 767px) 100vw, 512px"
            />
          </ImageViewer>
          <div className="space-y-4 p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="pr-2 text-xl leading-7 font-bold">{product.name}</DialogTitle>
              <p
                aria-live="polite"
                className="text-sm font-medium tabular-nums"
              >
                {t("unitPrice", { price: formatPrice(priceTetri, locale) })}
              </p>
              {description && (
                <DialogDescription className="text-sm leading-6 whitespace-pre-wrap text-muted-foreground">
                  {description}
                </DialogDescription>
              )}
            </DialogHeader>
            {detailsPending ? (
              <ProductOptionsSkeleton />
            ) : (
              product.modifierGroups.map((group) => (
                <ProductModifierGroup
                  key={group.id}
                  group={group}
                  selected={optionIds}
                  onChange={changeOptions}
                />
              ))
            )}
            {lineLimitReached && (
              <p
                role="alert"
                className="text-sm text-destructive"
              >
                {t("lineLimit")}
              </p>
            )}
            {quantityLimitReached && (
              <p
                role="alert"
                className="text-sm text-destructive"
              >
                {t("quantityLimit", { maximum: MAX_CART_QUANTITY })}
              </p>
            )}
            {differentLocation && (
              <div className="space-y-2">
                <p
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {t("differentLocation")}
                </p>
                <Button
                  variant="outline"
                  onClick={clearCart}
                >
                  {t("clearExistingOrder")}
                </Button>
              </div>
            )}
          </div>
        </div>
        <ProductDialogActions
          order={order}
          canStartSelection={canCustomizeAnother}
          returningToCartLine={returnOptionIds !== undefined}
          onChangeDraft={changeDraft}
        />
      </div>
      {SHOW_SHARE_BUTTON && <ProductShare product={product} />}
    </>
  )
}

export default ProductDialog
