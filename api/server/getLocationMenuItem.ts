import "server-only"

import { z } from "zod"
import { ApiError } from "@/api/apiError"
import { backendRequest } from "@/api/server/backendRequest"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { offspaceMenuItemSchema } from "@/schemas/api/locationMenuSchema"
import type { IMenuItem, IMenuItemSummary } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"

export const getLocationMenuItem = async (
  locationId: string,
  itemId: string,
  locale: TLocale
): Promise<IMenuItem & IMenuItemSummary> => {
  z.uuid().parse(locationId)
  z.uuid().parse(itemId)

  return backendRequest(
    `/locations/${locationId}/menu/items/${itemId}?locale=${locale}`,
    offspaceMenuItemSchema.refine((item) => item.id === itemId),
    () => {
      const menu = getMockMenu(locationId, locale)

      for (const category of menu.categories) {
        const item = category.items.find(({ id }) => id === itemId)

        if (item) {
          return { ...item, categoryId: category.id, imageURL: null }
        }
      }

      throw new ApiError(404, "Menu item unavailable")
    }
  )
}
