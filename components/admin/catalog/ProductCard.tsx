import ProductPhoto from "@/components/shared/media/ProductPhoto"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import ProductAvailability from "@/components/admin/catalog/ProductAvailability"
import {
  ADMIN_PRODUCT_CARD_BODY_CLASS_NAME,
  ADMIN_PRODUCT_IMAGE_CLASS_NAME,
} from "@/constants/admin/productGrid"
import { PRODUCT_CARD_CLASS_NAME } from "@/constants"
import { formatPrice } from "@/lib/formatPrice"
import { cn } from "@/lib/utils"

import { EyeOff } from "lucide-react"
import CatalogEditButton from "@/components/admin/catalog/CatalogEditButton"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  categoryName: string
  onOpen: () => void
  onEdit?: () => void
  product: IProduct
  pending: boolean
}

const ProductCard = ({ product, categoryName, onOpen, onEdit, pending }: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()

  return (
    <article
      aria-busy={pending}
      className={cn(
        PRODUCT_CARD_CLASS_NAME,
        "relative focus-within:ring-2 focus-within:ring-ring aria-busy:opacity-65"
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        disabled={pending}
        aria-label={product.name}
        aria-haspopup="dialog"
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
      />
      <div className={ADMIN_PRODUCT_IMAGE_CLASS_NAME}>
        <ProductPhoto
          imageURL={product.imageURL}
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, (max-width: 1535px) 33vw, 25vw"
        />
      </div>
      <div className={cn(ADMIN_PRODUCT_CARD_BODY_CLASS_NAME, "break-words")}>
        <h3 className="line-clamp-2 text-base leading-5 font-medium">{product.name}</h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">{categoryName}</p>
        {product.description && (
          <p className="line-clamp-1 text-sm text-muted-foreground">{product.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <span className="text-base leading-5 font-semibold tabular-nums">
            {formatPrice(product.priceTetri, locale)}
          </span>
          <div className="flex items-center gap-2">
            <ProductAvailability available={product.available} />
            {!product.visible && (
              <span className="text-muted-foreground">
                <EyeOff
                  aria-hidden
                  className="size-3.5"
                />
                <span className="sr-only">{t("hidden")}</span>
              </span>
            )}
          </div>
        </div>
      </div>
      {onEdit && (
        <CatalogEditButton
          onEdit={onEdit}
          disabled={pending}
          label={`${t("editProduct")}: ${product.name}`}
          className="absolute top-2 right-2 z-20"
        />
      )}
    </article>
  )
}

export default ProductCard
