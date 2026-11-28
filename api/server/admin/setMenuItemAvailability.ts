import "server-only"

import { ApiError } from "@/api/admin/apiError"
import { availabilityMutationResponseSchema } from "@/schemas/admin/api/catalogSchema"
import type { IAdminContext } from "@/types/admin/api/adminContext"

export const setMenuItemAvailability = async (
  { client, path, locations }: IAdminContext,
  menuId: string,
  itemId: string,
  available: boolean
): Promise<string[]> => {
  const locationIds = locations.filter((location) => location.menuId === menuId).map(({ id }) => id)
  const writes = await Promise.allSettled(
    locationIds.map((locationId) =>
      client(
        `${path}/locations/${locationId}/items/${itemId}/availability`,
        availabilityMutationResponseSchema
          .omit({ menuId: true })
          .refine(
            (result) =>
              result.locationId === locationId &&
              result.itemId === itemId &&
              result.available === available
          ),
        "PUT",
        { available }
      )
    )
  )

  const failure = writes.find((write) => write.status === "rejected")

  if (failure) {
    const reason: unknown = failure.reason

    if (
      reason instanceof ApiError &&
      reason.status < 500 &&
      writes.every(
        (write) =>
          write.status === "rejected" &&
          write.reason instanceof ApiError &&
          write.reason.status < 500
      )
    ) {
      throw reason
    }

    throw new ApiError(503, "apiMutationUncertain")
  }

  return locationIds
}
