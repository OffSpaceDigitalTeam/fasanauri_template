"use client"

import { getCartLineKey } from "@/lib/cart/getCartLineKey"

import type { ReactElement } from "react"

import { ShoppingCart } from "lucide-react"
import { useTranslations } from "next-intl"
import CartLine from "@/components/features/cart/items/CartLine"
import CartItemsSkeleton from "@/components/features/cart/items/CartItemsSkeleton"
import { useCart } from "@/hooks/cart/useCart"

interface IProps {
  showDescription?: boolean
  checkout?: boolean
}

const CartItems = ({ showDescription = false, checkout = false }: IProps): ReactElement => {
  const t = useTranslations("Cart")
  const lines = useCart((state) => state.lines)
  const ready = useCart((state) => state.ready)

  if (!ready) {
    return (
      <CartItemsSkeleton
        showDescription={showDescription}
        checkout={checkout}
      />
    )
  }

  if (!lines.length) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <ShoppingCart
          className="size-10 text-muted-foreground"
          aria-hidden
        />
        <h2 className="text-lg font-medium">{t("emptyTitle")}</h2>
        <p className="max-w-xs text-sm leading-6 text-muted-foreground">{t("emptyDescription")}</p>
      </div>
    )
  }

  return (
    <ul>
      {lines.map((line) => (
        <CartLine
          key={getCartLineKey(line)}
          line={line}
          showDescription={showDescription}
          checkout={checkout}
        />
      ))}
    </ul>
  )
}

export default CartItems
