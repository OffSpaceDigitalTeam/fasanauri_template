import type { TLocale } from "@/types/locale"

export interface IRestaurant {
  id: string
  slug: string
  displayName: string
}

export interface ILocationHours {
  weekday: number
  opensAt: string
  closesAt: string
}

export interface ILocation {
  id: string
  name: string
  pickupAddress: string
  latitude: string
  longitude: string
  deliveryRadiusMeters: number
  timezone: string
  hours: ILocationHours[]
}

export interface IModifierOption {
  id: string
  name: string
  priceDeltaTetri: number
  sortOrder: number
}

export interface IModifierGroup {
  id: string
  name: string
  minSelections: number
  maxSelections: number
  sortOrder: number
  options: IModifierOption[]
}

export interface IMenuItem {
  id: string
  name: string
  description: string | null
  priceMinor: number
  imageKey: string | null
  imageURL?: string | null
  sortOrder: number
  modifierGroups: IModifierGroup[]
}

export interface IMenuCategory {
  id: string
  name: string
  imageURL?: string | null
  sortOrder: number
  items: IMenuItem[]
}

export interface ILocationMenu {
  locationId: string
  locationName: string
  menuId: string
  locale: TLocale
  defaultLocale: TLocale
  categories: IMenuCategory[]
}

export interface ILocationMenuOverview extends Omit<ILocationMenu, "categories"> {
  categories: Omit<IMenuCategory, "items">[]
}

export interface IMenuItemSummary extends Omit<IMenuItem, "modifierGroups"> {
  categoryId: string
}

export interface ILocalizedMenu extends Pick<ILocationMenu, "locationId" | "locale"> {
  categories: Pick<IMenuCategory, "items">[]
}
