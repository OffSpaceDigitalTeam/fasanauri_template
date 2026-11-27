import "server-only"

import { backendRequest } from "@/api/server/backendRequest"
import { getMockRestaurant } from "@/api/mock/catalog/getMockRestaurant"
import { restaurantSchema } from "@/schemas/api/restaurantSchema"
import type { IRestaurant } from "@/types/api/catalog"

export const getRestaurant = async (): Promise<IRestaurant> => {
  return backendRequest("/restaurant", restaurantSchema, getMockRestaurant)
}
