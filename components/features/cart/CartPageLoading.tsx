import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import CartItemsSkeleton from "@/components/features/cart/items/CartItemsSkeleton"
import { Skeleton } from "@/components/ui/skeleton"

const CartPageLoading = (): ReactElement => {
  const t = useTranslations("Cart")

  return (
    <main
      id="main-content"
      aria-busy="true"
      className="site-container py-10"
    >
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <CartItemsSkeleton />
      <Skeleton
        aria-hidden="true"
        className="my-6 h-16 w-full"
      />
      <Skeleton
        aria-hidden="true"
        className="h-11 w-full"
      />
    </main>
  )
}

export default CartPageLoading
