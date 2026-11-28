import { z } from "zod"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { ApiError } from "@/api/admin/apiError"
import { readAdminItemPage } from "@/api/server/admin/readAdminItemPage"
import { offspaceAdminItemSchema } from "@/schemas/admin/api/catalogSchema"
import { getAdminProduct } from "@/lib/admin/products/getAdminProduct"
import type { TAdminItemPage } from "@/types/admin/api/backend"
import type { IAdminContext } from "@/types/admin/api/adminContext"
import type { IAdminMenuItem } from "@/types/admin/api/catalog"
import type { TLocale } from "@/types/locale"

interface IOptions {
  query: string
  locale: TLocale
  categoryId?: string
  offset: number
  signal: AbortSignal
}

export const searchAdminItems = async (
  context: IAdminContext,
  menuId: string,
  { query, locale, categoryId, offset, signal }: IOptions
): Promise<TAdminItemPage> => {
  if (!query) {
    return readAdminItemPage(context, menuId, offset, signal, categoryId)
  }

  const search = query.normalize("NFKC").toLocaleLowerCase(locale)
  const end = offset + ADMIN_ITEM_BATCH_SIZE
  const matches = new Map<string, IAdminMenuItem>()
  const limit = 100
  const params = new URLSearchParams({ limit: String(limit) })

  if (categoryId) {
    params.set("categoryId", categoryId)
  }

  for (let upstreamOffset = 0; upstreamOffset <= 2_147_483_647; upstreamOffset += limit) {
    params.set("offset", String(upstreamOffset))
    const { items, pagination } = await context.client(
      `${context.path}/menus/${menuId}/items?${params}`,
      z.object({
        items: z.array(offspaceAdminItemSchema).max(limit),
        pagination: z.object({
          limit: z.literal(limit),
          offset: z.literal(upstreamOffset),
          hasMore: z.boolean(),
        }),
      }),
      "GET",
      undefined,
      signal
    )

    if (
      (pagination.hasMore && items.length !== limit) ||
      (categoryId && items.some((item) => item.categoryId !== categoryId))
    ) {
      throw new ApiError(502, "apiInvalidResponse")
    }

    for (const item of items) {
      const { name } = getAdminProduct(item, locale)

      if (name.normalize("NFKC").toLocaleLowerCase(locale).includes(search)) {
        matches.set(item.id, item)
      }
    }

    if (matches.size > end || !pagination.hasMore) {
      return {
        items: [...matches.values()].slice(offset, end),
        pagination: { limit: ADMIN_ITEM_BATCH_SIZE, offset, hasMore: matches.size > end },
      }
    }
  }

  throw new ApiError(502, "apiInvalidResponse")
}
