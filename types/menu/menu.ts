import type { IMenuItem, IMenuItemSummary } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"
import type { IBackendPage } from "@/types/api/backendPage"

export type TCategoryCounts = Record<string, number>
export interface ICategory {
  id: string
  name: string
  imageURL: string | null
}
export interface IProductSummary extends Omit<IMenuItemSummary, "priceMinor"> {
  priceTetri: number
  locationId: string
  locale: TLocale
  imageURL: string
}
export interface IProduct extends IProductSummary {
  modifierGroups: IMenuItem["modifierGroups"]
}
export interface IMenuFilters {
  category: string
  place: string
  search: string
}
export interface IMenuPage {
  products: IProductSummary[]
  total: number
  categoryCounts: TCategoryCounts
}
export interface IInitialMenuData {
  categories: ICategory[]
  products: IProductSummary[]
  menuId: string
  pagination: IBackendPage<IMenuItemSummary>["pagination"]
}
export interface IProductGroup {
  category: ICategory
  products: IProductSummary[]
}
export interface IHiddenCategoryCounts {
  left: number
  right: number
}
export interface ISearchDebouncer {
  schedule: (value: string) => void
  flush: (value: string) => void
  cancel: () => void
}
