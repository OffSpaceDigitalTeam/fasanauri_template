import type { z } from "zod"
import { ApiError } from "@/api/apiError"
import { menuItemPageSchema } from "@/schemas/api/menuItemPageSchema"
import type { TLocale } from "@/types/locale"

export const getMenuItemPage = async (
  locationId: string,
  locale: TLocale,
  offset: number,
  categoryId: string,
  signal: AbortSignal,
  search = ""
): Promise<z.infer<typeof menuItemPageSchema>> => {
  const query = new URLSearchParams({ locale, offset: String(offset) })

  if (categoryId) {
    query.set("categoryId", categoryId)
  }

  if (search) {
    query.set("search", search)
  }

  const response = await fetch(
    `/api/locations/${encodeURIComponent(locationId)}/menu/items?${query}`,
    { signal }
  )

  if (!response.ok) {
    throw new ApiError(response.status, "Menu page unavailable")
  }

  return menuItemPageSchema.parse(await response.json())
}
