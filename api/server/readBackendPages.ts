import { ApiError } from "@/api/apiError"
import type { IBackendPage } from "@/types/api/backendPage"

export const readBackendPages = async <T>(
  readPage: (limit: number, offset: number) => Promise<IBackendPage<T>>
): Promise<T[]> => {
  const limit = 100
  const rows: T[] = []

  for (let offset = 0; offset <= 2_147_483_647; offset += limit) {
    const { items, pagination } = await readPage(limit, offset)

    if (
      pagination.limit !== limit ||
      pagination.offset !== offset ||
      (pagination.hasMore && items.length !== limit)
    ) {
      throw new ApiError(503, "Invalid backend pagination")
    }

    rows.push(...items)

    if (!pagination.hasMore) {
      return rows
    }
  }

  throw new ApiError(503, "Invalid backend pagination")
}
