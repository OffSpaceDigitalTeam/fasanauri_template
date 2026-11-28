import type { IProduct } from "@/types/admin/product"
import type { TLocale } from "@/types/locale"

export const localizeProduct = (product: IProduct, locale: TLocale): IProduct => {
  const selected = product.translations[locale]

  return {
    ...product,
    name: selected.name,
    description: selected.description,
  }
}
