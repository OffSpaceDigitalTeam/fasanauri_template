"use client"

import { getCartLineUnitPrice } from "@/lib/cart/getCartLineUnitPrice"

import type { ReactElement } from "react"
import { useState } from "react"
import { toast } from "sonner"
import CartAddedToast from "@/components/features/cart/feedback/CartAddedToast"

import { useTranslations } from "next-intl"
import QuantityControl from "@/components/shared/quantity/QuantityControl"
import OrderLineOptions from "@/components/shared/OrderLineOptions"
import CardImage from "@/components/shared/media/CardImage"
import CartProductTitle from "@/components/features/cart/items/CartProductTitle"
import CartRemoveDialog from "@/components/features/cart/items/CartRemoveDialog"
import { useCart } from "@/hooks/cart/useCart"
import QuantityPrice from "@/components/shared/quantity/QuantityPrice"
import type { ICartLine } from "@/types/cart"
import { cn } from "@/lib/utils"

interface IProps {
  line: ICartLine
  showDescription?: boolean
  checkout?: boolean
}

const CartLine = ({ line, showDescription = false, checkout = false }: IProps): ReactElement => {
  const t = useTranslations("Cart")
  const menu = useTranslations("Menu")
  const setQuantity = useCart((state) => state.setQuantity)
  const openProduct = useCart((state) => state.openProduct)
  const [removalOpen, setRemovalOpen] = useState(false)

  const changeQuantity = (quantity: number): void => {
    if (quantity === 0) {
      setRemovalOpen(true)

      return
    }

    setQuantity(line.product.id, line.modifierOptionIds, quantity)
  }

  const showProduct = (): void => {
    openProduct(line)
  }

  const confirmRemove = (): void => {
    setQuantity(line.product.id, line.modifierOptionIds, 0)
    toast.custom(
      (id) => (
        <CartAddedToast
          product={line.product}
          change={{ action: "removeFromOrder" }}
          onClose={() => toast.dismiss(id)}
          onOpen={() => openProduct(line)}
        />
      ),
      { duration: 5000 }
    )
  }

  const title = line.product.name

  return (
    <li
      className={cn(
        "grid gap-2 border-b py-3 last:border-0",
        checkout
          ? "grid-cols-[4.25rem_minmax(0,1fr)_auto] sm:grid-cols-[5rem_minmax(0,1fr)_auto]"
          : "grid-cols-[4rem_minmax(0,1fr)_auto] sm:grid-cols-[5rem_minmax(0,1fr)_auto]"
      )}
    >
      <button
        type="button"
        onClick={showProduct}
        aria-label={title}
        aria-haspopup="dialog"
        className={cn(
          "group/card relative overflow-hidden rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring",
          checkout ? "size-17 sm:size-20" : "size-16 sm:size-20"
        )}
      >
        <CardImage
          imageURL={line.product.imageURL}
          alt={menu("placeholderImage", { title })}
          sizes={checkout ? "(max-width: 639px) 68px, 80px" : "(max-width: 639px) 64px, 80px"}
        />
      </button>
      <div
        className={cn(
          "flex min-w-0 flex-col justify-between gap-1",
          checkout ? "min-h-17 sm:min-h-20" : "min-h-16 sm:min-h-20"
        )}
      >
        <div>
          <CartProductTitle line={line} />
          <OrderLineOptions line={line} />
          {showDescription && line.product.description?.trim() && (
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {line.product.description}
            </p>
          )}
        </div>
        <p className="text-base font-semibold">
          <QuantityPrice
            priceMinor={getCartLineUnitPrice(line)}
            quantity={line.quantity}
          />
        </p>
      </div>
      <div className="flex items-center justify-end">
        <QuantityControl
          quantity={line.quantity}
          minimum={0}
          onChange={changeQuantity}
          label={t("quantityFor", { title })}
        />
      </div>
      <CartRemoveDialog
        open={removalOpen}
        onOpenChange={setRemovalOpen}
        onConfirm={confirmRemove}
        title={title}
      />
    </li>
  )
}

export default CartLine
