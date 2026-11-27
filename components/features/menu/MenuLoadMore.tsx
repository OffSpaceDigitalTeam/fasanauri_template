"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import ProductGridSkeleton from "@/components/features/menu/products/ProductGridSkeleton"
import { Button } from "@/components/ui/button"
import { MENU_ITEMS_PER_BATCH } from "@/constants/menu/pagination"

interface IProps {
  loading: boolean
  failed: boolean
  loadMore: () => void
}

const MenuLoadMore = ({ loading, failed, loadMore }: IProps): ReactElement => {
  const t = useTranslations("Menu")

  return (
    <div className="mt-6 space-y-4 text-center [overflow-anchor:none]">
      {failed && (
        <p
          role="alert"
          className="text-sm text-destructive"
        >
          {t("error")}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="lg"
        loading={loading}
        className="h-11 min-w-36 disabled:opacity-65"
        onClick={loadMore}
      >
        {t(loading ? "loadingMore" : failed ? "retry" : "loadMore")}
      </Button>
      {loading && (
        <div
          role="status"
          aria-label={t("loadingMore")}
        >
          <ProductGridSkeleton count={MENU_ITEMS_PER_BATCH} />
        </div>
      )}
    </div>
  )
}

export default MenuLoadMore
