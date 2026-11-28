import type { ICategory } from "@/types/admin/category"
import type { IProduct } from "@/types/admin/product"

export interface ICatalogProductDialog {
  kind: "product"
  editing: boolean
  product?: IProduct
  draft?: IProduct
  image?: File
}

export interface ICatalogCategoryDialog {
  kind: "category"
  category?: ICategory
  draft?: ICategory
  image?: File
}

export type TCatalogDialog = ICatalogProductDialog | ICatalogCategoryDialog

export type TSaveCatalogProduct = (
  draft: IProduct,
  options: {
    image?: File
    keepImage: boolean
    applyAvailabilityToLocations: boolean
    draftMatches: () => boolean
  }
) => Promise<boolean>

export type TSaveCatalogCategory = (
  draft: ICategory,
  options: { image?: File; removeImage: boolean }
) => Promise<boolean>
