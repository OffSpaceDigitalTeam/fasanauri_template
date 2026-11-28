import type { TBackendLocation } from "@/types/admin/api/backend"

export const getEffectiveAvailability = (
  itemId: string,
  available: boolean,
  location?: TBackendLocation
): boolean => {
  return (
    location?.itemAvailabilityOverrides.find((override) => override.itemId === itemId)?.available ??
    available
  )
}
