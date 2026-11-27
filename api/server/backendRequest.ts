import "server-only"

import type { ZodType } from "zod"

import { ApiError } from "@/api/apiError"
import { requestOffspace } from "@/api/server/requestOffspace"

// actual backend requests replace development fixtures whenever credentials are configured.
export const backendRequest = async <T>(
  path: string,
  schema: ZodType<T>,
  mock: () => T,
  body?: unknown
): Promise<T> => {
  const response = await requestOffspace(path, body)

  if (!response) {
    return schema.parse(mock())
  }

  if (!response.ok) {
    throw new ApiError(response.status, "Backend request failed")
  }

  try {
    const data: unknown = await response.json()

    return schema.parse(data)
  } catch {
    throw new ApiError(503, "Invalid backend response")
  }
}
