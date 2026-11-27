import type { TProductOrderAction } from "@/types/cart"

export const getProductOrderAction = (quantity: number, savedQuantity = 0): TProductOrderAction => {
  if (savedQuantity === 0) {
    return "addToCart"
  }

  if (quantity === 0) {
    return "removeFromOrder"
  }

  return "updateOrder"
}
