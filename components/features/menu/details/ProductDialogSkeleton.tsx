import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import ProductPhoto from "@/components/shared/media/ProductPhoto"
import ProductOptionsSkeleton from "@/components/features/menu/details/ProductOptionsSkeleton"
import { formatPrice } from "@/lib/formatPrice"
import type { IProductSummary } from "@/types/menu/menu"

interface IProps {
  summary?: IProductSummary
}

const ProductDialogSkeleton = ({ summary }: IProps): ReactElement => {
  const t = useTranslations("Menu")

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[calc(var(--radius-xl)-1px)]">
      {summary ? (
        <>
          <div className="relative h-(--product-image-height) shrink-0 bg-muted">
            <ProductPhoto
              imageURL={summary.imageURL}
              alt=""
              sizes="(max-width: 767px) 100vw, 512px"
            />
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="pr-2 text-xl leading-7 font-bold">{summary.name}</DialogTitle>
              <p className="text-sm font-medium">
                {t("unitPrice", { price: formatPrice(summary.priceTetri, summary.locale) })}
              </p>
              {summary.description?.trim() && (
                <p className="text-sm leading-6 text-muted-foreground">{summary.description}</p>
              )}
            </DialogHeader>
            <ProductOptionsSkeleton />
          </div>
        </>
      ) : (
        <>
          <DialogTitle className="sr-only">{t("loadingProduct")}</DialogTitle>
          <Skeleton
            aria-hidden="true"
            className="h-(--product-image-height) shrink-0 rounded-none"
          />
          <div
            aria-hidden="true"
            className="min-h-0 flex-1 space-y-4 overflow-hidden p-4 sm:p-6"
          >
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <ProductOptionsSkeleton />
          </div>
        </>
      )}
      <div
        aria-hidden="true"
        className="flex shrink-0 gap-3 border-t p-4 sm:p-6"
      >
        <Skeleton className="h-11 w-28" />
        <Skeleton className="h-11 flex-1" />
      </div>
    </div>
  )
}

export default ProductDialogSkeleton
