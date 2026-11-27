import type { TLocale } from "@/types/locale"

export interface IPriceCheckItem {
  menuItemId: string
  quantity: number
  modifierOptionIds: string[]
}

export interface IPriceCheckRequest {
  locale?: TLocale
  items: IPriceCheckItem[]
}

export interface IPricedOption {
  optionId: string
  optionName: string
  priceDeltaTetri: number
}

export interface IPricedItem {
  menuItemId: string
  itemName: string
  quantity: number
  unitPriceTetri: number
  modifiersTotalTetri: number
  lineTotalTetri: number
  options: IPricedOption[]
}

export interface IPriceCheckResponse {
  locationId: string
  menuId: string
  locale: TLocale
  currency: "GEL"
  foodTotalTetri: number
  items: IPricedItem[]
}
