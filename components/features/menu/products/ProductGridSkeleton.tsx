import type { ReactElement } from "react"
import ProductCardSkeletons from "@/components/shared/catalog/ProductCardSkeletons"
import { PRODUCT_GRID_CLASS_NAME } from "@/constants"

interface IProps {
  count?: number
}

const ProductGridSkeleton = ({ count = 12 }: IProps): ReactElement => {
  return (
    <div
      aria-hidden
      className={`${PRODUCT_GRID_CLASS_NAME} product-skeleton mt-5`}
    >
      <ProductCardSkeletons count={count} />
    </div>
  )
}

export default ProductGridSkeleton
