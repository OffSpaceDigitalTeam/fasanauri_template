import { localizeProduct } from "@/lib/admin/products/localizeProduct"
import { mapLocales } from "@/lib/i18n/mapLocales"
import type { TLocale } from "@/types/locale"
import type { IProduct, TLocalizedProductInput } from "@/types/admin/product"

interface IProductDraft {
  values: TLocalizedProductInput
  imageURL: string | null
  locale: TLocale
  sortOrder: number
  initialProduct?: IProduct
  imageRemoved?: boolean
}

export const getProductFromDraft = ({
  values,
  imageURL,
  locale,
  sortOrder,
  initialProduct,
  imageRemoved = false,
}: IProductDraft): IProduct => {
  const translations = mapLocales((language) => ({
    name: values.translations[language].name,
    description: values.translations[language].description || null,
  }))

  return localizeProduct(
    {
      id: initialProduct?.id ?? "",
      categoryId: values.categoryId,
      priceTetri: Math.round(Number(values.price) * 100),
      imageKey: imageRemoved ? null : (initialProduct?.imageKey ?? null),
      imageURL,
      sortOrder: initialProduct?.sortOrder ?? sortOrder,
      available: values.available,
      visible: initialProduct?.visible ?? true,
      groupIds: initialProduct?.groupIds ?? [],
      translations,
      name: "",
      description: null,
    },
    locale
  )
}
