import { MAX_CART_LINES, MAX_CART_QUANTITY } from "@/constants"
import { addCartLine } from "@/lib/cart/addCartLine"
import { getCartLineKey } from "@/lib/cart/getCartLineKey"
import { validateModifierSelection } from "@/lib/cart/validateModifierSelection"
import type { ICartLine, ICartStore, TProductOrderChange } from "@/types/cart"

export const saveProductOrder = (
  store: ICartStore,
  selection: ICartLine,
  originalOptionIds?: string[]
): TProductOrderChange | null => {
  const { lines, ready } = store
  const { product, quantity, modifierOptionIds } = selection
  const targetKey = getCartLineKey(selection)
  const originalKey =
    originalOptionIds && getCartLineKey({ product, modifierOptionIds: originalOptionIds })

  const original = originalKey
    ? lines.find((line) => getCartLineKey(line) === originalKey)
    : undefined

  const sameSelection = originalKey === targetKey
  const target = sameSelection
    ? undefined
    : lines.find((line) => getCartLineKey(line) === targetKey)

  if (
    !ready ||
    (originalOptionIds && !original) ||
    !Number.isInteger(quantity) ||
    quantity < (original ? 0 : 1) ||
    (target?.quantity ?? 0) + quantity > MAX_CART_QUANTITY ||
    (lines.length > 0 && lines[0].product.locationId !== product.locationId) ||
    (!original && !target && lines.length >= MAX_CART_LINES) ||
    (quantity > 0 && !validateModifierSelection(product.modifierGroups, modifierOptionIds))
  ) {
    return null
  }

  const otherLines = original ? lines.filter((line) => getCartLineKey(line) !== originalKey) : lines
  store.replaceLines(
    quantity === 0
      ? otherLines
      : sameSelection
        ? lines.map((line) => (getCartLineKey(line) === targetKey ? selection : line))
        : addCartLine(otherLines, selection)
  )
  store.setCartTab("order")

  if (quantity === 0) {
    return { action: "removeFromOrder" }
  }

  if (!original) {
    return { action: "addToCart", quantity }
  }

  return {
    action: "updateOrder",
    quantityDelta: quantity - original.quantity,
    optionsChanged: !sameSelection,
  }
}
