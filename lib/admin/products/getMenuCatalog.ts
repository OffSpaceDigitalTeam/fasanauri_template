import { getAdminCategory } from "@/lib/admin/products/getAdminCategory"
import { getAdminProduct } from "@/lib/admin/products/getAdminProduct"
import type { IAdminCategory } from "@/types/admin/api/catalog"
import type { TLocale } from "@/types/locale"
import type { IMenuCatalog } from "@/types/admin/menuCatalog"

// admin reads retain drafts, hidden records, and missing translations for editing.
export const getMenuCatalog = (categories: IAdminCategory[], locale: TLocale): IMenuCatalog => {
  return {
    categories: categories.map((category) => getAdminCategory(category, locale)),
    products: categories.flatMap((category) =>
      category.items.map((item) => getAdminProduct(item, locale))
    ),
  }
}
