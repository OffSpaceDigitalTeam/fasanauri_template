import type { ReactElement } from "react"
import ProductCatalogSkeleton from "@/components/admin/catalog/ProductCatalogSkeleton"
import { Skeleton } from "@/components/ui/skeleton"

const MenuLoading = (): ReactElement => {
  return (
    <div data-menu-workspace>
      <div
        aria-hidden="true"
        className="product-skeleton mb-4"
      >
        <Skeleton className="h-5 w-48 max-w-full" />
      </div>
      <ProductCatalogSkeleton />
    </div>
  )
}

export default MenuLoading
