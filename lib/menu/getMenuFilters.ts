import { ECategory } from "@/constants/menu/categories"
import type { IMenuFilters } from "@/types/menu/menu"

export const getMenuFilters = (params: Pick<URLSearchParams, "get">): IMenuFilters => {
  return {
    category: params.get("category") ?? ECategory.All,
    place: params.get("place") ?? "",
    search: (params.get("search") ?? "").slice(0, 100).trim(),
  }
}
