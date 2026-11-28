import type { TBackendLocation } from "@/types/admin/api/backend"

export const applyAvailabilityOverride = (
  locations: TBackendLocation[],
  change: { itemId: string; available: boolean } & (
    { locationId: string } | { locationIds: string[] }
  )
): TBackendLocation[] => {
  const targets = new Set("locationIds" in change ? change.locationIds : [change.locationId])

  return locations.map((location) =>
    targets.has(location.id)
      ? {
          ...location,
          itemAvailabilityOverrides: [
            ...location.itemAvailabilityOverrides.filter(({ itemId }) => itemId !== change.itemId),
            { itemId: change.itemId, available: change.available },
          ],
        }
      : location
  )
}
