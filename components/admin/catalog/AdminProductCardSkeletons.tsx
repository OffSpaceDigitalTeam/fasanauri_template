import type { ReactElement } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ADMIN_PRODUCT_CARD_BODY_CLASS_NAME,
  ADMIN_PRODUCT_IMAGE_CLASS_NAME,
} from "@/constants/admin/productGrid"

const AdminProductCardSkeletons = ({ count = 12 }: { count?: number }): ReactElement => {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          data-admin-product-skeleton
          className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card"
        >
          <div className={ADMIN_PRODUCT_IMAGE_CLASS_NAME}>
            <Skeleton className="absolute inset-0 rounded-none" />
            <Skeleton className="absolute top-2 right-2 size-7.5 rounded-lg" />
          </div>
          <div className={ADMIN_PRODUCT_CARD_BODY_CLASS_NAME}>
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <div className="mt-auto flex items-center justify-between gap-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

export default AdminProductCardSkeletons
