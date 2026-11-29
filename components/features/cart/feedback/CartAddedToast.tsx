"use client"

import { X } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import ProductPhoto from "@/components/shared/media/ProductPhoto"
import { useCart } from "@/hooks/cart/useCart"
import { updateProductDialogURL } from "@/lib/menu/updateProductDialogURL"
import type { TProductOrderChange } from "@/types/cart"
import type { IProduct } from "@/types/menu/menu"
import type { ReactElement } from "react"

interface IProps {
  product: IProduct
  change: TProductOrderChange
  onClose: () => void
  modifierOptionIds?: string[]
}

const CartAddedToast = ({ product, change, onClose, modifierOptionIds }: IProps): ReactElement => {
  const t = useTranslations("Cart")
  const format = useFormatter()
  const common = useTranslations("Common")
  const setCartOpen = useCart((state) => state.setCartOpen)
  const removed = change.action === "removeFromOrder"
  const updated = change.action === "updateOrder"
  const quantityChange =
    updated && change.quantityDelta !== 0
      ? t(change.quantityDelta > 0 ? "quantityIncreased" : "quantityDecreased", {
          count: Math.abs(change.quantityDelta),
        })
      : null

  const optionsChange = updated && change.optionsChanged ? t("optionsUpdated") : null

  const handleAction = (): void => {
    onClose()

    if (removed) {
      updateProductDialogURL(product.id, modifierOptionIds, product.locationId)

      return
    }

    setCartOpen(true)
  }

  return (
    <div className="notification-slide-in relative w-[min(356px,calc(100vw-2rem))] max-w-full rounded-lg border bg-popover text-popover-foreground shadow-lg">
      <button
        type="button"
        onClick={handleAction}
        aria-label={removed ? t("viewProduct", { title: product.name }) : t("viewCart")}
        aria-haspopup="dialog"
        className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg p-3 pr-14 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <span className="relative size-14 shrink-0 overflow-hidden rounded-md">
          <ProductPhoto
            imageURL={product.imageURL}
            sizes="56px"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">
            {t(removed ? "removed" : updated ? "updated" : "added")}
          </span>
          <span className="mt-1 flex items-baseline gap-1.5 text-xs text-muted-foreground">
            <span className="line-clamp-2">{product.name}</span>
            {change.action === "addToCart" && (
              <span className="shrink-0 whitespace-nowrap tabular-nums">
                × {format.number(change.quantity)}
              </span>
            )}
          </span>
          {updated && (
            <span className="mt-1 block text-xs text-muted-foreground">
              {[quantityChange, optionsChange].filter(Boolean).join(" · ") ||
                t("quantityUnchanged")}
            </span>
          )}
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        aria-label={common("close")}
        className="absolute top-1/2 right-3 -translate-y-1/2"
      >
        <X aria-hidden />
      </Button>
    </div>
  )
}

export default CartAddedToast
