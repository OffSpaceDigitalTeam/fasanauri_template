import "server-only"

import { ApiError } from "@/api/admin/apiError"
import { backendClient } from "@/api/server/admin/backendClient"
import { readBackendPages } from "@/api/server/admin/readBackendPages"
import { getConfiguredRestaurant } from "@/api/server/admin/getConfiguredRestaurant"
import { readOffspaceIdentity } from "@/api/server/admin/readOffspaceIdentity"
import { getStaffToken } from "@/lib/admin/auth/getStaffToken"
import {
  adminMembershipSchema,
  locationSummarySchema,
  menuSummarySchema,
} from "@/schemas/admin/api/catalogSchema"
import type { IAdminContext } from "@/types/admin/api/adminContext"

export const getAdminContext = async (accessToken?: string): Promise<IAdminContext> => {
  const token = accessToken ?? (await getStaffToken())
  const restaurant = await getConfiguredRestaurant()
  const { client, admin } = backendClient(token, restaurant.id)
  const path = `/admin/restaurants/${restaurant.id}`
  const membership = await readOffspaceIdentity(
    (options) => admin.me(options),
    adminMembershipSchema,
    "staff"
  )

  if (membership.restaurantId !== restaurant.id) {
    throw new ApiError(403, "apiForbidden")
  }

  const [locations, menus] = await Promise.all([
    readBackendPages(client, `${path}/locations`, locationSummarySchema),
    readBackendPages(client, `${path}/menus`, menuSummarySchema),
  ])

  return { restaurant, role: membership.role, locations, menus, client, path }
}
