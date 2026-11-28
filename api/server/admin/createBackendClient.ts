import { z } from "zod"

import { ApiError } from "@/api/admin/apiError"
import { getBackendError } from "@/api/server/admin/getBackendError"
import type { TBackendClient, TBackendMethod } from "@/types/admin/api/client"

const errorSchema = z.object({
  message: z.string().optional(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
})

export const createBackendClient = (
  baseURL: string,
  token: string,
  request: typeof fetch = fetch
): TBackendClient => {
  return async <T>(
    path: string,
    schema: z.ZodType<T>,
    method: TBackendMethod = "GET",
    body?: unknown,
    signal?: AbortSignal
  ): Promise<T> => {
    let response: Response
    const multipart = body instanceof FormData

    try {
      const timeout = AbortSignal.timeout(10000)
      response = await request(`${baseURL}/v1${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(multipart ? {} : { "Content-Type": "application/json" }),
        },
        cache: "no-store",
        redirect: "error",
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        body: multipart ? body : JSON.stringify(body),
      })
    } catch {
      throw new ApiError(503, "apiUnavailable")
    }

    if (!response.ok) {
      const parsed = errorSchema.safeParse(await response.json().catch(() => null))

      throw getBackendError(
        response.status,
        path.startsWith("/admin/restaurants/"),
        parsed.data?.message,
        parsed.data?.issues,
        multipart
      )
    }

    const result = schema.safeParse(await response.json().catch(() => null))

    if (!result.success) {
      throw new ApiError(502, "apiInvalidResponse")
    }

    return result.data
  }
}
