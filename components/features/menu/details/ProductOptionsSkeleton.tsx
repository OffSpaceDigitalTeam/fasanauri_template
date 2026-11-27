import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import { Skeleton } from "@/components/ui/skeleton"

const ProductOptionsSkeleton = (): ReactElement => {
  const t = useTranslations("Menu")

  return (
    <div
      role="status"
      className="product-skeleton space-y-2"
    >
      <span className="sr-only">{t("loadingProduct")}</span>
      <div
        aria-hidden="true"
        className="space-y-2"
      >
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-3 w-28" />
        <div className="overflow-hidden rounded-lg border">
          <div className="flex h-11 items-center gap-3 border-b px-3">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="flex h-11 items-center gap-3 px-3">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductOptionsSkeleton
