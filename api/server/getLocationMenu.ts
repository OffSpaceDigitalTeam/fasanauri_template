import "server-only"

import { z } from "zod"

import { backendRequest } from "@/api/server/backendRequest"
import { ApiError } from "@/api/apiError"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { offspaceLocationMenuOverviewSchema } from "@/schemas/api/locationMenuSchema"
import type { ILocationMenuOverview } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"

export const getLocationMenu = async (
  locationId: string,
  locale?: TLocale
): Promise<ILocationMenuOverview> => {
  z.uuid().parse(locationId)
  const query = locale ? `?locale=${locale}` : ""

  const menu = await backendRequest(
    `/locations/${locationId}/menu${query}`,
    offspaceLocationMenuOverviewSchema,
    () => {
      const menu = getMockMenu(locationId, locale)

      return {
        ...menu,
        categories: menu.categories.map(({ id, name, sortOrder }) => ({
          id,
          name,
          sortOrder,
          imageURL: null,
        })),
      }
    }
  )

  if (menu.locationId !== locationId || (locale && menu.locale !== locale)) {
    throw new ApiError(503, "Menu scope mismatch")
  }

  return menu
}
