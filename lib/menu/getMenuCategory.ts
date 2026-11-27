import { ECategory } from "@/constants/menu/categories"

export const getMenuCategory = (value: string | null): string => {
  return value ?? ECategory.All
}
