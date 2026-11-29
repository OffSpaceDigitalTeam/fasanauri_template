import { getCartLineKey } from "@/lib/cart/getCartLineKey"
import { getCartLineUnitPrice } from "@/lib/cart/getCartLineUnitPrice"
import type { ICartLine } from "@/types/cart"

export const canApplyPendingProductOrder = (requested: ICartLine, verified: ICartLine): boolean => {
  // an early click only confirms the displayed item and price. show any options for review first.
  return (
    verified.product.modifierGroups.every(
      ({ maxSelections, options }) => maxSelections === 0 || options.length === 0
    ) &&
    requested.quantity === verified.quantity &&
    getCartLineKey(requested) === getCartLineKey(verified) &&
    getCartLineUnitPrice(requested) === getCartLineUnitPrice(verified)
  )
}
