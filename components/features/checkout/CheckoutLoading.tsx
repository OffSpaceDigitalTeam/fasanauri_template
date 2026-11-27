import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import CartItemsSkeleton from "@/components/features/cart/items/CartItemsSkeleton"
import { Skeleton } from "@/components/ui/skeleton"
import { CHECKOUT_GRID_CLASS_NAME } from "@/constants/checkoutLayout"

const CheckoutLoading = (): ReactElement => {
  const t = useTranslations("Checkout")

  return (
    <main
      id="main-content"
      aria-busy="true"
      className="site-container py-6 md:flex md:flex-1 md:flex-col md:py-8"
    >
      <h1 className="sr-only">{t("title")}</h1>
      <div className={CHECKOUT_GRID_CLASS_NAME}>
        <div
          className="space-y-4"
          aria-hidden="true"
        >
          <div className="space-y-5 rounded-xl border p-5">
            <Skeleton className="h-8 w-40 max-w-full" />
            <Skeleton className="h-5 w-28" />
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="space-y-2"
              >
                <Skeleton className="h-4 w-20" />
                <Skeleton className={index === 3 ? "h-20" : "h-10"} />
              </div>
            ))}
            <Skeleton className="h-11" />
          </div>
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <section aria-label={t("summary")}>
          <Skeleton
            className="h-6 w-32"
            aria-hidden="true"
          />
          <CartItemsSkeleton checkout />
        </section>
        <div
          aria-hidden="true"
          className="space-y-4 rounded-xl border p-5 md:col-span-2 lg:col-span-1"
        >
          <Skeleton className="h-6 w-36" />
          {[0, 1, 2].map((index) => (
            <Skeleton
              key={index}
              className="h-12"
            />
          ))}
        </div>
      </div>
    </main>
  )
}

export default CheckoutLoading
