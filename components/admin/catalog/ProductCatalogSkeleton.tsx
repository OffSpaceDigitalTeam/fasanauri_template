import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"
import AdminProductCardSkeletons from "@/components/admin/catalog/AdminProductCardSkeletons"
import { ADMIN_PRODUCT_GRID_CLASS_NAME } from "@/constants/admin/productGrid"

const ProductCatalogSkeleton = (): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <div
      role="status"
      aria-label={t("loadingProducts")}
      className="product-skeleton grid items-start gap-4 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-6"
    >
      <div
        aria-hidden="true"
        className="min-w-0 space-y-3 rounded-xl border p-4"
      >
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-20 xl:hidden" />
          </div>
          <Skeleton className="size-9 xl:hidden" />
        </div>
        <Skeleton className="hidden h-11 xl:block" />
        <div className="hidden gap-2 xl:grid">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="flex h-14 items-center gap-2 rounded-lg border px-2"
            >
              <Skeleton className="size-10 shrink-0 rounded-md" />
              <Skeleton className="h-4 w-24 max-w-[60%]" />
            </div>
          ))}
        </div>
        <Skeleton className="hidden h-14 xl:block" />
      </div>
      <div
        aria-hidden="true"
        className="min-w-0 space-y-4"
      >
        <div className="flex justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-7 w-40 max-w-full" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <Skeleton className="h-11" />
          <Skeleton className="h-11 w-full sm:w-36" />
        </div>
        <div className={ADMIN_PRODUCT_GRID_CLASS_NAME}>
          <AdminProductCardSkeletons />
        </div>
      </div>
    </div>
  )
}

export default ProductCatalogSkeleton
