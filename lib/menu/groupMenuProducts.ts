import type { ICategory, IProductSummary, IProductGroup } from "@/types/menu/menu"

export const groupMenuProducts = (
  products: IProductSummary[],
  categories: ICategory[]
): IProductGroup[] => {
  return categories
    .map((category) => ({
      category,
      products: products.filter((product) => product.categoryId === category.id),
    }))
    .filter((group) => group.products.length > 0)
}
