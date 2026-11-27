import "server-only"

import type { z } from "zod"
import { ApiError } from "@/api/apiError"
import { getLocationMenuItems } from "@/api/server/getLocationMenuItems"
import { MENU_ITEMS_PER_BATCH } from "@/constants/menu/pagination"
import type { menuItemPageSchema } from "@/schemas/api/menuItemPageSchema"
import type { IMenuItemSummary } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"

interface IOptions {
  locationId: string
  locale: TLocale
  search: string
  categoryId?: string
  offset: number
  signal: AbortSignal
}

export const searchLocationMenuItems = async ({
  locationId,
  locale,
  search,
  categoryId,
  offset,
  signal,
}: IOptions): Promise<z.infer<typeof menuItemPageSchema>> => {
  const query = search.normalize("NFKC").toLocaleLowerCase(locale)
  const end = offset + MENU_ITEMS_PER_BATCH
  const matches = new Map<string, IMenuItemSummary>()
  let menuId: string | undefined

  for (let upstreamOffset = 0; upstreamOffset <= 2_147_483_647; upstreamOffset += 100) {
    signal.throwIfAborted()
    const page = await getLocationMenuItems(locationId, locale, upstreamOffset, categoryId, 100)

    if (menuId && menuId !== page.menuId) {
      throw new ApiError(503, "Menu assignment changed")
    }

    menuId = page.menuId

    for (const item of page.items) {
      if (item.name.normalize("NFKC").toLocaleLowerCase(locale).includes(query)) {
        matches.set(item.id, item)
      }
    }

    if (matches.size > end || !page.pagination.hasMore) {
      return {
        locationId,
        menuId,
        locale,
        items: [...matches.values()].slice(offset, end),
        pagination: { limit: MENU_ITEMS_PER_BATCH, offset, hasMore: matches.size > end },
      }
    }
  }

  throw new ApiError(503, "Invalid backend pagination")
}
