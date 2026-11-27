"use client"

import { Suspense, useEffect } from "react"
import { useLocale } from "next-intl"
import type { ReactElement } from "react"

import { usePathname } from "@/i18n/navigation"
import ProductModal from "@/components/features/menu/details/ProductModal"
import { useOptionalCatalog } from "@/hooks/useOptionalCatalog"
import { useCartLocale } from "@/hooks/cart/useCartLocale"
import placeholderFood from "@/assets/images/placeholder_food.webp"
import OrderNotifications from "@/components/features/orders/notifications/OrderNotifications"
import { useCart } from "@/hooks/cart/useCart"
import { useDemoOrderConfirmation } from "@/hooks/orders/useDemoOrderConfirmation"

const CartRuntime = (): ReactElement | null => {
  const pathname = usePathname()
  const catalog = useOptionalCatalog()
  const demo = catalog?.demo ?? false
  const locale = useLocale()
  const hydrate = useCart((state) => state.hydrate)
  useDemoOrderConfirmation(demo)
  useCartLocale(catalog !== null)
  useEffect(() => {
    if (catalog) {
      hydrate(demo ? placeholderFood.src : undefined, locale)
    }
  }, [hydrate, demo, locale, catalog])

  if (!catalog) {
    return null
  }

  return (
    <>
      <Suspense fallback={null}>{pathname !== "/" && <ProductModal />}</Suspense>
      <OrderNotifications />
    </>
  )
}

export default CartRuntime
