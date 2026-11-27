import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import ProductGridSkeleton from "@/components/features/menu/products/ProductGridSkeleton"
import { Skeleton } from "@/components/ui/skeleton"

const MenuLoading = (): ReactElement => {
  const t = useTranslations("Menu")

  return (
    <>
      <div
        aria-hidden
        className="product-skeleton sticky top-18 z-30 w-full shrink-0 border-b bg-menu-panel/97 backdrop-blur-md"
      >
        <div className="site-container py-2">
          <div className="mx-10 xl:mx-0">
            <div className="flex gap-1 overflow-hidden py-1">
              {Array.from({ length: 12 }, (_, index) => (
                <div
                  key={`category-loading-${index}`}
                  className="flex h-20 w-23 shrink-0 flex-col items-center justify-start gap-1 p-2 sm:h-32 sm:w-27 sm:gap-2"
                >
                  <Skeleton className="aspect-square w-7 shrink-0 rounded-lg sm:w-18" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              ))}
            </div>
          </div>
          <Skeleton className="mt-2 h-10 w-full max-w-md bg-background/80" />
        </div>
      </div>
      <main
        id="main-content"
        aria-label={t("loading")}
        className="site-container min-h-0 flex-1 pt-6 pb-12 sm:pt-8 sm:pb-16"
      >
        <div className="product-skeleton mb-5 flex min-h-9 items-center gap-2 sm:mb-6 sm:min-h-10">
          <Skeleton className="h-9 w-48 sm:h-10" />
          <Skeleton className="h-5 w-8 sm:h-6" />
        </div>
        <div className="product-skeleton mb-4">
          <Skeleton className="h-7 w-36" />
        </div>
        <ProductGridSkeleton />
      </main>
    </>
  )
}

export default MenuLoading
