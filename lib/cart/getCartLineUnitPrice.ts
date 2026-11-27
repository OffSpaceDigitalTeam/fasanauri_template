import type { ICartLine } from "@/types/cart"

export const getCartLineUnitPrice = (line: ICartLine): number => {
  return (
    line.product.priceTetri +
    line.product.modifierGroups
      .flatMap((group) => group.options)
      .filter((option) => line.modifierOptionIds.includes(option.id))
      .reduce((total, option) => total + option.priceDeltaTetri, 0)
  )
}
