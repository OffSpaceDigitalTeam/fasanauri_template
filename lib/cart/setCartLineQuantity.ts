import { MAX_CART_QUANTITY } from "@/constants"
import type { ICartLine } from "@/types/cart"

export const setCartLineQuantity = (
  lines: ICartLine[],
  productId: string,
  modifierOptionIds: string[],
  quantity: number
): ICartLine[] => {
  if (!Number.isFinite(quantity)) {
    return lines
  }

  const key = [...modifierOptionIds].sort().join(":")

  return lines
    .map((line) =>
      line.product.id === productId && [...line.modifierOptionIds].sort().join(":") === key
        ? { ...line, quantity: Math.min(MAX_CART_QUANTITY, Math.floor(quantity)) }
        : line
    )
    .filter((line) => line.quantity > 0)
}
