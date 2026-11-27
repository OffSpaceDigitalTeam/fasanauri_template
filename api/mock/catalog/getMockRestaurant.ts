import seed from "@/api/mock/data/restaurant.json"
import { getMockId } from "@/api/mock/catalog/getMockId"
import type { IRestaurant } from "@/types/api/catalog"

export const getMockRestaurant = (): IRestaurant => {
  return { id: getMockId("restaurant"), slug: seed.slug, displayName: seed.displayName }
}
