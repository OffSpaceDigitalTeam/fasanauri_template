import "server-only"

import type { z } from "zod"
import { ApiError } from "@/api/apiError"
import { backendRequest } from "@/api/server/backendRequest"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { getMockPage } from "@/api/mock/catalog/getMockPage"
import { MENU_ITEMS_PER_BATCH } from "@/constants/menu/pagination"
import { offspaceMenuItemPageSchema } from "@/schemas/api/menuItemPageSchema"
import type { menuItemPageSchema } from "@/schemas/api/menuItemPageSchema"
import type { TLocale } from "@/types/locale"

export const getLocationMenuItems = async (
  locationId: string,
  locale: TLocale,
  offset = 0,
  categoryId?: string,
  limit = MENU_ITEMS_PER_BATCH
): Promise<z.infer<typeof menuItemPageSchema>> => {
  const query = new URLSearchParams({ locale, limit: String(limit), offset: String(offset) })

  if (categoryId) {
    query.set("categoryId", categoryId)
  }

  return backendRequest(
    `/locations/${locationId}/menu/items?${query}`,
    offspaceMenuItemPageSchema.refine(
      (page) =>
        page.locationId === locationId &&
        page.locale === locale &&
        page.pagination.limit === limit &&
        page.pagination.offset === offset &&
        page.items.length <= limit &&
        (!page.pagination.hasMore || page.items.length === limit) &&
        (!categoryId || page.items.every((item) => item.categoryId === categoryId))
    ),
    () => {
      const mock = getMockMenu(locationId, locale)
      const categories = categoryId
        ? mock.categories.filter(({ id }) => id === categoryId)
        : mock.categories

      if (categoryId && categories.length === 0) {
        throw new ApiError(404, "Category unavailable")
      }

      const items = categories.flatMap((category) =>
        category.items.map(({ id, name, description, priceMinor, imageKey, sortOrder }) => ({
          id,
          name,
          description,
          priceMinor,
          imageKey,
          imageURL: null,
          sortOrder,
          categoryId: category.id,
        }))
      )

      return { locationId, menuId: mock.menuId, locale, ...getMockPage(items, limit, offset) }
    }
  )
}
