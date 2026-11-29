import type { IAdminCategory } from "@/types/admin/api/catalog"

export const supportsCategoryImages = (categories: Pick<IAdminCategory, "imageKey">[]): boolean => {
  return categories.some(({ imageKey }) => imageKey !== undefined)
}
