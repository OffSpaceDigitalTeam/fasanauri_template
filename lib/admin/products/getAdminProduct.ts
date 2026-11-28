import { mapLocales } from "@/lib/i18n/mapLocales"
import { getCatalogLabel } from "@/lib/admin/products/getCatalogLabel"
import { getLocaleMessages } from "@/lib/i18n/getLocaleMessages"
import type { IAdminMenuItem } from "@/types/admin/api/catalog"
import type { TLocale } from "@/types/locale"
import type { IProduct } from "@/types/admin/product"

export const getAdminProduct = (item: IAdminMenuItem, locale: TLocale): IProduct => {
  const names = mapLocales((language) => item.translations[language]?.name ?? "")

  return {
    ...item,
    priceTetri: item.priceMinor,
    name: getCatalogLabel(names, locale) ?? getLocaleMessages(locale).Admin.untitledProduct,
    description: item.translations[locale]?.description ?? null,
    translations: mapLocales(
      (language) => item.translations[language] ?? { name: "", description: null }
    ),
    imageURL: item.imageURL ?? null,
  }
}
