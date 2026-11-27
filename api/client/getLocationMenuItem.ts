import { ApiError } from "@/api/apiError"
import { menuItemSchema } from "@/schemas/api/locationMenuSchema"
import type { IMenuItem, IMenuItemSummary } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"

export const getLocationMenuItem = async (
  locationId: string,
  itemId: string,
  locale: TLocale,
  signal?: AbortSignal
): Promise<IMenuItem & IMenuItemSummary> => {
  const response = await fetch(
    `/api/locations/${encodeURIComponent(locationId)}/menu/items/${encodeURIComponent(itemId)}?locale=${locale}`,
    { signal, cache: "no-store" }
  )

  if (!response.ok) {
    throw new ApiError(response.status, "Menu item unavailable")
  }

  const item = menuItemSchema.parse(await response.json())
  signal?.throwIfAborted()

  if (item.id !== itemId) {
    throw new ApiError(503, "Menu item scope mismatch")
  }

  return item
}
