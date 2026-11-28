import placeholderFood from "@/assets/images/placeholder_food.webp"
import type { IMenuItemSummary } from "@/types/api/catalog"
import type { IProductSummary } from "@/types/menu/menu"
import type { TLocale } from "@/types/locale"

export const getMenuProduct = <T extends IMenuItemSummary>(
  { priceMinor, ...item }: T,
  locationId: string,
  locale: TLocale
): Omit<T, "priceMinor"> & IProductSummary => {
  return {
    ...item,
    priceTetri: priceMinor,
    locationId,
    locale,
    imageURL: item.imageURL ?? placeholderFood.src,
  }
}
