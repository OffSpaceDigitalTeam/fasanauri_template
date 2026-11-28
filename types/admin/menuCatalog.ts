import type { ICategory } from "@/types/admin/category"
import type { IProduct } from "@/types/admin/product"

export interface IMenuCatalog {
  categories: ICategory[]
  products: IProduct[]
}
