import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import ProductPhoto from "@/components/shared/media/ProductPhoto"
import ProductAvailability from "@/components/admin/catalog/ProductAvailability"
import ProductPriceField from "@/components/admin/catalog/ProductPriceField"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  product: IProduct
  available: boolean
  applying: boolean
}

const ProductSummary = ({ product, available, applying }: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const description = product.description?.trim()

  return (
    <>
      <div
        data-admin-product-media
        className="relative h-(--product-image-height)"
      >
        <ProductPhoto
          imageURL={product.imageURL}
          alt={product.name}
          viewerTitle={product.name}
          sizes="(max-width: 767px) 100vw, 36rem"
          className="relative block h-full w-full overflow-hidden bg-muted"
        />
      </div>
      <div
        aria-busy={applying}
        className="space-y-3 px-5 pt-3 pb-5 transition-opacity aria-busy:opacity-65 motion-reduce:transition-none"
      >
        <div className="flex items-center justify-between gap-3">
          <ProductPriceField priceTetri={product.priceTetri} />
          <ProductAvailability
            available={available}
            size="default"
          />
        </div>
        {description && (
          <p className="whitespace-pre-wrap break-words leading-7 text-muted-foreground">
            {description}
          </p>
        )}
        {!product.visible && <p className="text-sm font-medium">{t("hidden")}</p>}
      </div>
    </>
  )
}

export default ProductSummary
