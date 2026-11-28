import { ApiError } from "@/api/admin/apiError"
import type { TAdminItemPage, TBackendMenu } from "@/types/admin/api/backend"

export const appendMenuItems = (
  menu: TBackendMenu,
  items: TAdminItemPage["items"]
): TBackendMenu => {
  const categoryIds = new Set(menu.categories.map((category) => category.id))

  if (items.some((item) => !categoryIds.has(item.categoryId))) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  const incoming = new Map(items.map((item) => [item.id, item.categoryId]))

  if (incoming.size !== items.length) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  const categories = menu.categories.map((category) => {
    const combined = new Map(
      category.items
        .filter((item) => (incoming.get(item.id) ?? item.categoryId) === category.id)
        .map((item) => [item.id, item])
    )

    for (const item of items) {
      if (item.categoryId === category.id) {
        combined.set(item.id, item)
      }
    }

    return { ...category, items: [...combined.values()] }
  })

  return { ...menu, categories }
}
