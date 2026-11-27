import seed from "@/api/mock/data/restaurant.json"
import { getMockId } from "@/api/mock/catalog/getMockId"
import type { ILocation } from "@/types/api/catalog"

export const getMockLocations = (): ILocation[] => {
  return seed.locations
    .filter((location) => location.active)
    .map((location) => ({
      id: getMockId(`location/${location.key}`),
      name: location.name,
      pickupAddress: location.pickupAddress,
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      deliveryRadiusMeters: location.deliveryRadiusMeters,
      timezone: location.timezone,
      hours: location.hours,
    }))
}
