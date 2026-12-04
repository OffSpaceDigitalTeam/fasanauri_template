import "server-only"

import { OffspaceApiError, OffspaceResponseError } from "@offspacedigital/api-client"
import { z } from "zod"

import { ApiError } from "@/api/admin/apiError"
import { backendClient } from "@/api/server/admin/backendClient"
import { getBackendError } from "@/api/server/admin/getBackendError"
import { getBogRuntimeCredentials } from "@/api/server/admin/getBogRuntimeCredentials"
import { getConfiguredRestaurant } from "@/api/server/admin/getConfiguredRestaurant"
import { readOffspaceIdentity } from "@/api/server/admin/readOffspaceIdentity"
import { getStaffToken } from "@/lib/admin/auth/getStaffToken"
import { adminMembershipSchema } from "@/schemas/admin/api/catalogSchema"

const responseSchema = z.strictObject({
  authenticated: z.literal(true),
  merchantIdVerified: z.literal(false),
})

export const verifyBogAuthentication = async (): Promise<{
  authenticated: true
  merchantIdVerified: false
}> => {
  const token = await getStaffToken()
  const restaurant = await getConfiguredRestaurant()
  const { admin } = backendClient(token, restaurant.id)
  const membership = await readOffspaceIdentity(
    (options) => admin.me(options),
    adminMembershipSchema,
    "staff"
  )

  if (membership.restaurantId !== restaurant.id) {
    throw new ApiError(403, "apiForbidden")
  }

  if (membership.role !== "owner") {
    throw new ApiError(403, "apiOwnerRequired")
  }

  try {
    const result: unknown = await admin.verifyBogAuthentication(getBogRuntimeCredentials(), {
      signal: AbortSignal.timeout(10000),
    })

    return responseSchema.parse(result)
  } catch (error) {
    if (error instanceof OffspaceApiError) {
      throw getBackendError(error.status, true, error.message)
    }

    if (error instanceof OffspaceResponseError) {
      throw new ApiError(502, "apiInvalidResponse")
    }

    if (error instanceof z.ZodError) {
      throw new ApiError(502, "apiInvalidResponse")
    }

    if (error instanceof ApiError) {
      throw error
    }

    throw new ApiError(503, "apiUnavailable")
  }
}
