import { getCartLineKey } from "@/lib/cart/getCartLineKey"
import type { ICartLine } from "@/types/cart"

export const haveCartPricesChanged = (before: ICartLine[], after: ICartLine[]): boolean => {
  const pricedByKey = new Map(after.map((line) => [getCartLineKey(line), line]))

  return (
    before.length !== after.length ||
    before.some((line) => {
      const priced = pricedByKey.get(getCartLineKey(line))

      if (
        !priced ||
        line.quantity !== priced.quantity ||
        line.product.priceTetri !== priced.product.priceTetri
      ) {
        return true
      }

      const previousOptions = line.product.modifierGroups.flatMap((group) => group.options)
      const currentOptions = priced.product.modifierGroups.flatMap((group) => group.options)

      return line.modifierOptionIds.some(
        (id) =>
          previousOptions.find((option) => option.id === id)?.priceDeltaTetri !==
          currentOptions.find((option) => option.id === id)?.priceDeltaTetri
      )
    })
  )
}
