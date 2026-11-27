"use client"

import type { ReactElement } from "react"

import { useTranslations } from "next-intl"
import CartItems from "@/components/features/cart/items/CartItems"
import CartSummary from "@/components/features/cart/CartSummary"
import CtaPattern from "@/components/shared/media/CtaPattern"
import { buttonVariants } from "@/components/ui/button"
import { useCart } from "@/hooks/cart/useCart"
import PlaceLink from "@/components/shared/navigation/PlaceLink"

const CartPageContent = (): ReactElement => {
  const t = useTranslations("Cart")
  const count = useCart((state) => state.count)
  const placeId = useCart((state) => state.lines[0]?.product.locationId)

  return (
    <main
      id="main-content"
      className="site-container py-10"
    >
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <CartItems />
      <CartSummary />
      <div className="mt-6 flex flex-col gap-3">
        {count > 0 && (
          <PlaceLink
            href="/checkout"
            placeId={placeId}
            className={buttonVariants({ className: "relative isolate h-11 overflow-hidden" })}
          >
            <CtaPattern />
            {t("checkout")}
          </PlaceLink>
        )}
        <PlaceLink
          href="/"
          placeId={placeId}
          className={buttonVariants({
            variant: "outline",
            className: "relative isolate h-11 overflow-hidden",
          })}
        >
          {t("continue")}
        </PlaceLink>
      </div>
    </main>
  )
}

export default CartPageContent
