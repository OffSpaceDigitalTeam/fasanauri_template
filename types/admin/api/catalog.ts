import type { TLocale } from "@/types/locale"

export interface IItemTranslation {
  name: string
  description: string | null
}

export type TItemTranslations = Record<TLocale, IItemTranslation>
export type TLabelTranslations = Record<TLocale, string>

export interface IAdminMenuItem {
  id: string
  categoryId: string
  priceMinor: number
  imageKey: string | null
  imageURL?: string | null
  sortOrder: number
  available: boolean
  visible: boolean
  translations: Partial<TItemTranslations>
  groupIds: string[]
}

export interface IAdminCategory {
  id: string
  imageKey?: string | null
  imageURL?: string | null
  sortOrder: number
  visible: boolean
  translations: Partial<TLabelTranslations>
  items: IAdminMenuItem[]
}

export interface IAdminModifierGroup {
  id: string
  minSelections: number
  maxSelections: number
  translations: Partial<TLabelTranslations>
}

export interface IAdminMenu {
  id: string
  internalName: string
  active: boolean
  locales: { tag: TLocale; enabled: boolean }[]
  categories: IAdminCategory[]
  modifierGroups: IAdminModifierGroup[]
}

export interface ILocationHours {
  weekday: number
  opensAt: string
  closesAt: string
}

export interface IAdminLocation {
  id: string
  name: string
  pickupAddress: string
  latitude: string
  longitude: string
  deliveryRadiusMeters: number
  timezone: string
  woltVenueId: string | null
  active: boolean
  menuId: string | null
  defaultLocale: TLocale | null
  hours: ILocationHours[]
  itemAvailabilityOverrides: { itemId: string; available: boolean }[]
}

export interface IItemWriteData {
  categoryId: string
  priceMinor: number
  imageKey: string | null
  sortOrder: number
  available: boolean
  visible: boolean
  translations: TItemTranslations
}

export interface ICategoryWriteData {
  sortOrder: number
  visible: boolean
  translations: TLabelTranslations
}
