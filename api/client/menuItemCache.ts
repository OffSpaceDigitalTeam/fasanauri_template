import { getLocationMenuItem } from "@/api/client/getLocationMenuItem"
import type { IMenuItem, IMenuItemSummary } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"

type TMenuItem = IMenuItem & IMenuItemSummary
const details = new Map<string, TMenuItem>()
const pending = new Map<string, Promise<TMenuItem>>()
const MAX_ENTRIES = 512

export const getCachedMenuItem = (
  locationId: string,
  itemId: string,
  locale: TLocale
): TMenuItem | null => {
  return details.get(`${locationId}:${locale}:${itemId}`) ?? null
}

export const loadMenuItem = async (
  locationId: string,
  itemId: string,
  locale: TLocale
): Promise<TMenuItem> => {
  const cached = getCachedMenuItem(locationId, itemId, locale)

  if (cached) {
    return cached
  }

  const key = `${locationId}:${locale}:${itemId}`
  const existing = pending.get(key)

  if (existing) {
    return existing
  }

  const request = getLocationMenuItem(locationId, itemId, locale, AbortSignal.timeout(15_000))
  pending.set(key, request)

  try {
    const item = await request
    details.delete(key)
    details.set(key, item)

    if (details.size > MAX_ENTRIES) {
      const oldest = details.keys().next().value

      if (oldest) {
        details.delete(oldest)
      }
    }

    return item
  } finally {
    pending.delete(key)
  }
}
