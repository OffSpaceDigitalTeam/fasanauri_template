import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import ProductCard from "@/components/admin/catalog/ProductCard"
import AdminProductCardSkeletons from "@/components/admin/catalog/AdminProductCardSkeletons"
import { ADMIN_PRODUCT_GRID_CLASS_NAME } from "@/constants/admin/productGrid"
import { getEffectiveAvailability } from "@/lib/admin/products/getEffectiveAvailability"
import type { IAdminLocation } from "@/types/admin/api/catalog"
import type { ICategory } from "@/types/admin/category"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  products: IProduct[]
  categories: ICategory[]
  location?: IAdminLocation
  loading: boolean
  searching: boolean
  empty: boolean
  pendingId?: string
  onOpen: (product: IProduct) => void
  onEdit?: (product: IProduct) => void
}

const ProductResults = ({
  products,
  categories,
  location,
  loading,
  searching,
  empty,
  pendingId,
  onOpen,
  onEdit,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")

  if (empty) {
    return (
      <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        {t("noProducts")}
      </p>
    )
  }

  return (
    <div
      aria-busy={loading}
      className={ADMIN_PRODUCT_GRID_CLASS_NAME}
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={{
            ...product,
            available: getEffectiveAvailability(product.id, product.available, location),
          }}
          categoryName={categories.find((entry) => entry.id === product.categoryId)?.name ?? ""}
          pending={product.id === pendingId}
          onOpen={() => onOpen(product)}
          onEdit={onEdit ? () => onEdit(product) : undefined}
        />
      ))}
      {loading && (
        <>
          <p
            role="status"
            className="sr-only"
          >
            {t(searching ? "searchingProducts" : "loadingProducts")}
          </p>
          <AdminProductCardSkeletons />
        </>
      )}
    </div>
  )
}

export default ProductResults
