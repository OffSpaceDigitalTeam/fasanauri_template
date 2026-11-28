import "server-only"

import { createAdminClient } from "@offspacedigital/api-client"
import type { AdminClient } from "@offspacedigital/api-client"

import { parseApiConfig } from "@/api/server/admin/parseApiConfig"
import { createBackendClient } from "@/api/server/admin/createBackendClient"
import type { TBackendClient } from "@/types/admin/api/client"

export const backendClient = (
  staffToken: string,
  restaurantId: string
): { client: TBackendClient; admin: AdminClient } => {
  const { baseURL, token } = parseApiConfig(process.env.OFFSPACE_BACKEND_API_URL, staffToken)

  return {
    client: createBackendClient(baseURL, token),
    admin: createAdminClient({ baseUrl: baseURL, restaurantId, accessToken: token }),
  }
}
