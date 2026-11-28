import { getCatalogLabel } from "@/lib/admin/products/getCatalogLabel"
import { getLocaleMessages } from "@/lib/i18n/getLocaleMessages"
import { mapLocales } from "@/lib/i18n/mapLocales"
import type { IAdminCategory } from "@/types/admin/api/catalog"
import type { ICategory } from "@/types/admin/category"
import type { TLocale } from "@/types/locale"

export const getAdminCategory = (category: IAdminCategory, locale: TLocale): ICategory => {
  return {
    id: category.id,
    sortOrder: category.sortOrder,
    visible: category.visible,
    name:
      getCatalogLabel(category.translations, locale) ??
      getLocaleMessages(locale).Admin.untitledCategory,
    translations: mapLocales((language) => category.translations[language] ?? ""),
    imageKey: category.imageKey ?? null,
    imageURL: category.imageURL ?? null,
  }
}
