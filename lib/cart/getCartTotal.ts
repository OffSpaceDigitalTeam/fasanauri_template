import { getCartLineUnitPrice } from "@/lib/cart/getCartLineUnitPrice"
import type { ICartLine } from "@/types/cart"

export const getCartTotal = (lines: ICartLine[]): number => {
  return lines.reduce((total, line) => total + getCartLineUnitPrice(line) * line.quantity, 0)
}
