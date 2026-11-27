import "server-only"

import { getRestaurant } from "@/api/server/getRestaurant"
import { getLocations } from "@/api/server/getLocations"
import { getPlace } from "@/api/adapters/getPlace"
import { ApiError } from "@/api/apiError"
import type { ICatalogContext } from "@/types/catalog"

export const getCatalogContext = async (): Promise<ICatalogContext> => {
  const [restaurant, locations] = await Promise.all([getRestaurant(), getLocations()])

  if (locations.length === 0) {
    throw new ApiError(503, "No active locations")
  }

  return {
    restaurant,
    places: locations.map(getPlace),
    demo: !process.env.OFFSPACE_BACKEND_API_URL && !process.env.OFFSPACE_BACKEND_RESTAURANT_TOKEN,
  }
}
