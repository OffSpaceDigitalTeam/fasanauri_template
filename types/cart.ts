import type { IProduct } from "@/types/menu/menu"
import type { ILocalizedMenu } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"
import type { IDemoOrder, IOrderActions, TCartTab } from "@/types/orders/order"

export interface ICartLine {
  product: IProduct
  modifierOptionIds: string[]
  quantity: number
}
export type TCartStorage = Pick<Storage, "getItem" | "setItem">
export type TProductOrderAction = "addToCart" | "updateOrder" | "removeFromOrder"

export type TProductOrderChange =
  | { action: "addToCart"; quantity: number }
  | { action: "updateOrder"; quantityDelta: number; optionsChanged: boolean }
  | { action: "removeFromOrder" }

export interface ICartStore extends IOrderActions {
  lines: ICartLine[]
  count: number
  totalMinor: number
  ready: boolean
  hydrate: (demoImageURL?: string, locale?: TLocale) => void
  addItem: (line: ICartLine) => void
  setQuantity: (productId: string, modifierOptionIds: string[], quantity: number) => void
  replaceLines: (lines: ICartLine[]) => void
  localizeMenu: (menu: ILocalizedMenu) => void
  clearCart: () => void
  pendingOrders: IDemoOrder[]
  selectedOrderId: number | null
  cartTab: TCartTab
  submitDemoOrder: (note?: string) => boolean
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  openProduct: (line: ICartLine) => void
}
