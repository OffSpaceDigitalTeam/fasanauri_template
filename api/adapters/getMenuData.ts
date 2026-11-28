import { ApiError } from "@/api/apiError"
import { getMenuProduct } from "@/api/adapters/getMenuProduct"
import type { ILocationMenuOverview } from "@/types/api/catalog"
import type { menuItemPageSchema } from "@/schemas/api/menuItemPageSchema"
import type { z } from "zod"
import type { IInitialMenuData } from "@/types/menu/menu"

export const getMenuData = (
  menu: ILocationMenuOverview,
  page: z.infer<typeof menuItemPageSchema>
): IInitialMenuData => {
  if (
    page.menuId !== menu.menuId ||
    page.items.some((item) => !menu.categories.some((category) => category.id === item.categoryId))
  ) {
    throw new ApiError(503, "Menu assignment changed")
  }

  return {
    categories: menu.categories.map(({ id, name, imageURL }) => ({
      id,
      name,
      imageURL: imageURL ?? null,
    })),
    menuId: menu.menuId,
    pagination: page.pagination,
    products: page.items.map((item) => getMenuProduct(item, menu.locationId, menu.locale)),
  }
}
