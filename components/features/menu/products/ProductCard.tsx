"use client"

import type { ReactElement } from "react"

import { useLocale } from "next-intl"
import { loadMenuItem } from "@/api/client/menuItemCache"
import ProductPhoto from "@/components/shared/media/ProductPhoto"
import { updateProductDialogURL } from "@/lib/menu/updateProductDialogURL"
import {
  PRODUCT_CARD_BODY_CLASS_NAME,
  PRODUCT_CARD_CLASS_NAME,
  PRODUCT_IMAGE_CLASS_NAME,
} from "@/constants"
import { formatPrice } from "@/lib/formatPrice"
import type { IProductSummary } from "@/types/menu/menu"

interface IProps {
  product: IProductSummary
  eager?: boolean
}

const ProductCard = ({ product, eager = false }: IProps): ReactElement => {
  const locale = useLocale()
  const showProduct = (): void => {
    updateProductDialogURL(product.id, [], product.locationId)
  }

  const preloadDetails = (): void => {
    void loadMenuItem(product.locationId, product.id, product.locale).catch(() => {
      // an open dialog can retry a failed preload.
    })
  }

  return (
    <button
      type="button"
      onClick={showProduct}
      onPointerEnter={preloadDetails}
      onFocus={preloadDetails}
      aria-haspopup="dialog"
      className={PRODUCT_CARD_CLASS_NAME}
    >
      <div className={PRODUCT_IMAGE_CLASS_NAME}>
        <ProductPhoto
          imageURL={product.imageURL}
          eager={eager}
          sizes="(max-width: 639px) calc(115vw - 37px), (max-width: 1023px) calc(57.5vw - 49px), (max-width: 1279px) calc(38.34vw - 40px), (max-width: 1839px) calc(28.75vw - 45px), 485px"
        />
      </div>
      <div className={PRODUCT_CARD_BODY_CLASS_NAME}>
        <h3 className="line-clamp-2 text-lg leading-6 font-medium">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-3">
          <span className="text-base font-semibold tabular-nums">
            {formatPrice(product.priceTetri, locale)}
          </span>
        </div>
      </div>
    </button>
  )
}

export default ProductCard
