import type { IProduct } from "@/types/menu/menu"
import type { TLocale } from "@/types/locale"

export const getProductShareURL = (origin: string, locale: TLocale, product: IProduct): string => {
  const url = new URL(`/${locale}`, origin)
  url.searchParams.set("place", product.locationId)
  url.searchParams.set("product", product.id)

  return url.toString()
}
