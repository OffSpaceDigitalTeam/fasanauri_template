import { PENDING_CREATION_ID } from "@/constants/admin/catalogPagination"
import { previewCatalogItem } from "@/lib/admin/company/previewCatalogItem"
import { getAdminProduct } from "@/lib/admin/products/getAdminProduct"
import type { IAdminMenuItem } from "@/types/admin/api/catalog"
import type { TCatalogMutation } from "@/types/admin/api/backend"
import type { TLocale } from "@/types/locale"
import type { IProduct } from "@/types/admin/product"

interface IOptions {
  items: IAdminMenuItem[]
  products: IProduct[]
  useUpdatedCatalog: boolean
  command: TCatalogMutation | null
  category: string
  locale: TLocale
  query: string
}

export const getFilteredCatalogProducts = ({
  items,
  products,
  useUpdatedCatalog,
  command,
  category,
  locale,
  query,
}: IOptions): IProduct[] => {
  const byId = new Map(products.map((product) => [product.id, product]))
  const filtered = items.map((item) => {
    const updated = useUpdatedCatalog ? byId.get(item.id) : undefined

    return updated ?? getAdminProduct(previewCatalogItem(item, command), locale)
  })

  const created = byId.get(PENDING_CREATION_ID)

  if (
    created &&
    created.name
      .normalize("NFKC")
      .toLocaleLowerCase(locale)
      .includes(query.normalize("NFKC").toLocaleLowerCase(locale))
  ) {
    filtered.push(created)
  }

  return category === "all"
    ? filtered
    : filtered.filter((product) => product.categoryId === category)
}
