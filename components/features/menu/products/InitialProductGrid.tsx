import type { ReactElement } from "react"

import ProductCard from "@/components/features/menu/products/ProductCard"
import { MENU_GRID_INITIAL_PRODUCT_COUNT, PRODUCT_GRID_CLASS_NAME } from "@/constants"
import type { IProductSummary } from "@/types/menu/menu"

interface IProps {
  products: IProductSummary[]
  eager: boolean
}

const InitialProductGrid = ({ products, eager }: IProps): ReactElement => {
  return (
    <div className={PRODUCT_GRID_CLASS_NAME}>
      {products.slice(0, MENU_GRID_INITIAL_PRODUCT_COUNT).map((product, index) => (
        <div
          key={product.id}
          data-product-index={index}
        >
          <ProductCard
            product={product}
            eager={eager && index < 4}
          />
        </div>
      ))}
    </div>
  )
}

export default InitialProductGrid
