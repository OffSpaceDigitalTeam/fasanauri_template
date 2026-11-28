import "server-only"

import { createWebsiteClient } from "@offspacedigital/api-client"
import type { WebsiteClient } from "@offspacedigital/api-client"
import type { z } from "zod"

import { ApiError } from "@/api/admin/apiError"
import { parseApiConfig } from "@/api/server/admin/parseApiConfig"
import { readOffspaceIdentity } from "@/api/server/admin/readOffspaceIdentity"
import { restaurantSchema } from "@/schemas/admin/api/catalogSchema"

export const getConfiguredRestaurant = async (): Promise<z.infer<typeof restaurantSchema>> => {
  const { baseURL, token } = parseApiConfig(
    process.env.OFFSPACE_BACKEND_API_URL,
    process.env.OFFSPACE_BACKEND_RESTAURANT_TOKEN
  )

  let client: WebsiteClient

  try {
    client = createWebsiteClient({ baseUrl: baseURL, restaurantToken: token })
  } catch {
    throw new ApiError(503, "apiConfiguration")
  }

  return readOffspaceIdentity(
    (options) => client.getRestaurant(options),
    restaurantSchema,
    "restaurant"
  )
}
