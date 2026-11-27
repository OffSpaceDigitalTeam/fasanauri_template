import type { IMenuFilters, IMenuPage, IProductSummary, TCategoryCounts } from "@/types/menu/menu"

export const filterProducts = (
  catalog: IProductSummary[],
  filters: Pick<IMenuFilters, "place" | "category">
): IMenuPage => {
  const products = catalog.filter(
    (product) =>
      product.locationId === filters.place &&
      (!filters.category || product.categoryId === filters.category)
  )

  const categoryCounts: TCategoryCounts = {}

  for (const product of products) {
    categoryCounts[product.categoryId] = (categoryCounts[product.categoryId] ?? 0) + 1
  }

  return { products, total: products.length, categoryCounts }
}
