import type { ReactElement } from "react"
import ProductWorkspace from "@/components/admin/catalog/ProductWorkspace"

const ProductsPage = (): ReactElement => {
  return (
    <div data-menu-workspace>
      <ProductWorkspace />
    </div>
  )
}

export default ProductsPage
