import type { IProduct } from "@/types/admin/product"
import type { TItemWrite } from "@/types/admin/api/backend"

export const getItemWriteData = (product: IProduct): TItemWrite => {
  return {
    categoryId: product.categoryId,
    priceMinor: product.priceTetri,
    imageKey: product.imageKey,
    sortOrder: product.sortOrder,
    available: product.available,
    visible: product.visible,
    translations: product.translations,
  }
}
