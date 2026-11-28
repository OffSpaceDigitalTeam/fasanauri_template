"use client"

import type { ReactElement } from "react"
import ProductSummary from "@/components/admin/catalog/ProductSummary"
import ProductModifierGroups from "@/components/admin/catalog/ProductModifierGroups"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  product: IProduct
  available: boolean
  groups: IAdminModifierGroup[]
  pending: boolean
  applying: boolean
  canEdit: boolean
}

const ProductDetails = ({
  product,
  available,
  groups,
  pending,
  applying,
  canEdit,
}: IProps): ReactElement => {
  return (
    <>
      <ProductSummary
        product={product}
        available={available}
        applying={applying}
      />
      <ProductModifierGroups
        key={product.id}
        product={product}
        groups={groups}
        canEdit={canEdit}
        pending={pending}
      />
    </>
  )
}

export default ProductDetails
