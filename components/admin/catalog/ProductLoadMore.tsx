import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import AdminProductCardSkeletons from "@/components/admin/catalog/AdminProductCardSkeletons"
import { ADMIN_PRODUCT_GRID_CLASS_NAME } from "@/constants/admin/productGrid"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"

interface IProps {
  disabled: boolean
  loading?: boolean
  errorCode?: string
  onMore: () => void
}

const ProductLoadMore = ({
  disabled,
  loading = false,
  errorCode,
  onMore,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <div className="space-y-4 text-center">
      {errorCode && (
        <p
          role="alert"
          className="text-sm text-destructive"
        >
          {t(getAdminMessageKey(errorCode))}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={disabled}
        loading={loading}
        className="h-11 min-w-36 disabled:opacity-65"
        onClick={onMore}
      >
        {t(loading ? "loadingProducts" : errorCode ? "retryProducts" : "loadMore")}
      </Button>
      {loading && (
        <div
          className={ADMIN_PRODUCT_GRID_CLASS_NAME}
          aria-hidden
        >
          <AdminProductCardSkeletons count={ADMIN_ITEM_BATCH_SIZE} />
        </div>
      )}
    </div>
  )
}

export default ProductLoadMore
