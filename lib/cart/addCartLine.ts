import { MAX_CART_LINES, MAX_CART_QUANTITY } from "@/constants"
import { getCartLineKey } from "@/lib/cart/getCartLineKey"
import { validateModifierSelection } from "@/lib/cart/validateModifierSelection"
import type { ICartLine } from "@/types/cart"

export const addCartLine = (lines: ICartLine[], item: ICartLine): ICartLine[] => {
  if (
    !Number.isFinite(item.quantity) ||
    item.quantity < 1 ||
    !validateModifierSelection(item.product.modifierGroups, item.modifierOptionIds) ||
    (lines.length > 0 && lines[0].product.locationId !== item.product.locationId)
  ) {
    return lines
  }

  const key = getCartLineKey(item)
  const quantity = Math.min(MAX_CART_QUANTITY, Math.floor(item.quantity))

  if (lines.some((line) => getCartLineKey(line) === key)) {
    return lines.map((line) =>
      getCartLineKey(line) === key
        ? { ...item, quantity: Math.min(MAX_CART_QUANTITY, line.quantity + quantity) }
        : line
    )
  }

  if (lines.length >= MAX_CART_LINES) {
    return lines
  }

  return [...lines, { ...item, modifierOptionIds: [...item.modifierOptionIds].sort(), quantity }]
}
