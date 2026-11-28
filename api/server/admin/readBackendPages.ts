import { z } from "zod"
import { ApiError } from "@/api/admin/apiError"
import type { TBackendClient } from "@/types/admin/api/client"

interface IOptions {
  categoryId?: string
  signal?: AbortSignal
}

export const readBackendPages = async <T>(
  client: TBackendClient,
  path: string,
  rowSchema: z.ZodType<T>,
  { categoryId, signal }: IOptions = {}
): Promise<T[]> => {
  const limit = 100
  const schema = z.object({
    items: z.array(rowSchema).max(limit),
    pagination: z.object({
      limit: z.literal(limit),
      offset: z.int().min(0).max(2_147_483_647),
      hasMore: z.boolean(),
    }),
  })

  const rows: T[] = []

  for (let offset = 0; offset <= 2_147_483_647; offset += limit) {
    signal?.throwIfAborted()
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })

    if (categoryId) {
      params.set("categoryId", categoryId)
    }

    const page = await client(`${path}?${params}`, schema, "GET", undefined, signal)

    if (
      page.pagination.offset !== offset ||
      (page.pagination.hasMore && page.items.length !== limit)
    ) {
      throw new ApiError(503, "apiInvalidResponse")
    }

    rows.push(...page.items)

    if (!page.pagination.hasMore) {
      return rows
    }
  }

  throw new ApiError(503, "apiInvalidResponse")
}
