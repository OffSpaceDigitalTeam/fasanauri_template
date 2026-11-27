import type { IBackendPage } from "@/types/api/backendPage"

export const getMockPage = <T>(rows: T[], limit: number, offset: number): IBackendPage<T> => {
  return {
    items: rows.slice(offset, offset + limit),
    pagination: { limit, offset, hasMore: offset + limit < rows.length },
  }
}
