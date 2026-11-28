import "server-only"

import { OffspaceApiError, OffspaceResponseError } from "@offspacedigital/api-client"
import type { CallOptions } from "@offspacedigital/api-client"
import type { ZodType } from "zod"

import { ApiError } from "@/api/admin/apiError"
import { getBackendError } from "@/api/server/admin/getBackendError"

export const readOffspaceIdentity = async <T>(
  read: (options: CallOptions) => Promise<unknown>,
  schema: ZodType<T>,
  source: "restaurant" | "staff"
): Promise<T> => {
  let data: unknown

  try {
    data = await read({ signal: AbortSignal.timeout(10000) })
  } catch (error) {
    if (error instanceof OffspaceApiError) {
      if (source === "restaurant" && [401, 403].includes(error.status)) {
        throw new ApiError(503, "apiConfiguration")
      }

      throw getBackendError(error.status, source === "staff", error.message)
    }

    if (error instanceof OffspaceResponseError) {
      throw new ApiError(502, "apiInvalidResponse")
    }

    throw new ApiError(503, "apiUnavailable")
  }

  const result = schema.safeParse(data)

  if (!result.success) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  return result.data
}
