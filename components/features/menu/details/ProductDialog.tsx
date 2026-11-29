"use client"

import type { ReactElement } from "react"

import { useLocale, useTranslations } from "next-intl"

import { MAX_CART_QUANTITY, SHOW_SHARE_BUTTON } from "@/constants"
import ProductDialogActions from "@/components/features/menu/details/ProductDialogActions"
import ProductModifierGroup from "@/components/features/menu/details/ProductModifierGroup"
import ProductOptionsSkeleton from "@/components/features/menu/details/ProductOptionsSkeleton"
import ProductPhoto from "@/components/shared/media/ProductPhoto"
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
    startNewSelection: returnOptionIds !== undefined,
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
  const modifications = product.modifierGroups.filter(
    ({ maxSelections, options }) => maxSelections > 0 && options.length > 0
  )

  const canCustomizeAnother =
    cartOptionIds !== undefined && !detailsPending && modifications.length > 0

  const changeDraft = (): void =>
    updateProductDialogURL(product.id, returnOptionIds ?? [], product.locationId, {
      editing: returnOptionIds !== undefined,
      returnOptionIds: returnOptionIds === undefined ? cartOptionIds : undefined,
    })

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[calc(var(--radius-xl)-1px)]">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <ProductPhoto
            imageURL={product.imageURL}
            alt={product.name}
            viewerTitle={product.name}
            eager
            sizes="(max-width: 767px) 100vw, 512px"
            className="relative block h-(--product-image-height) w-full shrink-0 overflow-hidden bg-muted"
          />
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
              modifications.length > 0 && (
                <section
                  aria-label={t("modifications")}
                  className="space-y-4"
                >
                  <h3 className="text-base font-semibold">{t("modifications")}</h3>
                  {modifications.map((group) => (
                    <ProductModifierGroup
                      key={group.id}
                      group={group}
                      selected={optionIds}
                      onChange={changeOptions}
                    />
                  ))}
                </section>
              )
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
