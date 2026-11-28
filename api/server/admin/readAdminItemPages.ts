import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { readAdminItemPage } from "@/api/server/admin/readAdminItemPage"
import type { IAdminContext } from "@/types/admin/api/adminContext"
import type { TAdminItemPage } from "@/types/admin/api/backend"

interface IOptions {
  through?: number
  itemId?: string
}

export const readAdminItemPages = async (
  context: IAdminContext,
  menuId: string,
  { through, itemId }: IOptions
): Promise<TAdminItemPage> => {
  const items = new Map<string, TAdminItemPage["items"][number]>()
  let pagination: TAdminItemPage["pagination"] = {
    limit: ADMIN_ITEM_BATCH_SIZE,
    offset: 0,
    hasMore: false,
  }

  if (through === undefined && !itemId) {
    return { items: [], pagination }
  }

  for (let offset = 0; offset <= 2_147_483_647; offset += ADMIN_ITEM_BATCH_SIZE) {
    const page = await readAdminItemPage(context, menuId, offset)

    for (const item of page.items) {
      items.set(item.id, item)
    }

    pagination = page.pagination

    if (
      !page.pagination.hasMore ||
      (itemId ? page.items.some((item) => item.id === itemId) : offset >= (through ?? 0))
    ) {
      break
    }
  }

  return { items: [...items.values()], pagination }
}
