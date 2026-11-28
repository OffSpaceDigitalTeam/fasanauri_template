import { ApiError } from "@/api/admin/apiError"
import { offspaceAdminItemPageSchema } from "@/schemas/admin/api/catalogSchema"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import type { TAdminItemPage } from "@/types/admin/api/backend"
import type { IAdminContext } from "@/types/admin/api/adminContext"

export const readAdminItemPage = async (
  context: IAdminContext,
  menuId: string,
  offset: number,
  signal?: AbortSignal,
  categoryId?: string
): Promise<TAdminItemPage> => {
  const params = new URLSearchParams({
    limit: String(ADMIN_ITEM_BATCH_SIZE),
    offset: String(offset),
  })

  if (categoryId) {
    params.set("categoryId", categoryId)
  }

  const page = await context.client(
    `${context.path}/menus/${menuId}/items?${params}`,
    offspaceAdminItemPageSchema,
    "GET",
    undefined,
    signal
  )

  if (
    page.pagination.offset !== offset ||
    (page.pagination.hasMore && page.items.length !== ADMIN_ITEM_BATCH_SIZE) ||
    (categoryId && page.items.some((item) => item.categoryId !== categoryId))
  ) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  return page
}
