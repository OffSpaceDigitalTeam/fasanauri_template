"use client"

import { SearchX } from "lucide-react"
import { useTranslations } from "next-intl"
import MenuHeading from "@/components/features/menu/MenuHeading"
import MenuLoadMore from "@/components/features/menu/MenuLoadMore"
import { useMenuFeed } from "@/hooks/menu/useMenuFeed"
import VirtualProductGrid from "@/components/features/menu/products/VirtualProductGrid"
import ProductCategorySection from "@/components/features/menu/products/ProductCategorySection"
import ProductGridSkeleton from "@/components/features/menu/products/ProductGridSkeleton"
import ProductModal from "@/components/features/menu/details/ProductModal"
import { ECategory } from "@/constants"
import { filterProducts } from "@/lib/menu/filterProducts"
import { groupMenuProducts } from "@/lib/menu/groupMenuProducts"
import { cn } from "@/lib/utils"
import type { IInitialMenuData } from "@/types/menu/menu"
import type { ReactElement } from "react"

interface IProps {
  title: string
  category: string
  search: string
  place: string
  initialData: IInitialMenuData
}

const MenuResults = ({ title, category, search, place, initialData }: IProps): ReactElement => {
  const t = useTranslations("Menu")
  const { categories } = initialData
  const searching = Boolean(search)
  const browse = useMenuFeed(initialData, place, category, !searching)
  const searchResult = useMenuFeed(initialData, place, category, searching, search)
  const {
    products: catalog,
    loading,
    failed,
    hasMore,
    offset,
    loadMore,
  } = searching ? searchResult : browse

  const { products, categoryCounts, total } = filterProducts(catalog, {
    category,
    place,
  })

  const empty = !hasMore && !loading && !failed && products.length === 0
  const groups = groupMenuProducts(products, categories)
  const grouped = category === ECategory.All && categories.length > 0

  return (
    <section
      aria-label={t("products")}
      aria-busy={loading}
      className={cn("w-full min-w-0", empty && "flex min-h-0 flex-1 flex-col")}
    >
      <ProductModal products={searching ? [...catalog, ...browse.products] : catalog} />
      <MenuHeading
        title={title}
        count={hasMore ? undefined : total}
        loading={loading && products.length === 0}
        error={failed}
      />
      {grouped ? (
        <>
          {groups.map((group, index) => (
            <ProductCategorySection
              key={group.category.id}
              id={group.category.id}
              title={group.category.name}
              products={group.products}
              count={hasMore ? undefined : categoryCounts[group.category.id]}
              first={index === 0}
            />
          ))}
        </>
      ) : (
        products.length > 0 && (
          <VirtualProductGrid
            products={products}
            eager
          />
        )
      )}
      {empty && (
        <div className="flex min-h-48 w-full flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center">
          <SearchX
            className="size-7 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <h2 className="font-medium">{t("emptyTitle")}</h2>
          <p className="max-w-md text-sm text-muted-foreground">{t("emptyDescription")}</p>
        </div>
      )}
      {loading && offset === 0 && (
        <div
          role="status"
          aria-label={t("loading")}
        >
          <ProductGridSkeleton />
        </div>
      )}
      {((hasMore && offset > 0) || failed) && (
        <MenuLoadMore
          loading={loading}
          failed={failed}
          loadMore={loadMore}
        />
      )}
    </section>
  )
}

export default MenuResults
