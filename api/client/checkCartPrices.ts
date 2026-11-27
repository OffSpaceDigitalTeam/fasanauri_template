import { priceCheckCart } from "@/api/client/priceCheckCart"
import { getCartLineKey } from "@/lib/cart/getCartLineKey"
import type { ICartLine } from "@/types/cart"
import type { TLocale } from "@/types/locale"

export const checkCartPrices = async (
  lines: ICartLine[],
  locale: TLocale
): Promise<ICartLine[]> => {
  const locationId = lines[0]?.product.locationId

  if (!locationId || lines.some((line) => line.product.locationId !== locationId)) {
    throw new Error("Choose one location")
  }

  const response = await priceCheckCart(locationId, {
    locale,
    items: lines.map((line) => ({
      menuItemId: line.product.id,
      quantity: line.quantity,
      modifierOptionIds: line.modifierOptionIds,
    })),
  })

  if (
    response.locationId !== locationId ||
    response.locale !== locale ||
    response.items.length !== lines.length
  ) {
    throw new Error("Invalid price check response")
  }

  return lines.map((line) => {
    const key = getCartLineKey(line)
    const priced = response.items.find(
      (item) =>
        item.menuItemId === line.product.id &&
        item.quantity === line.quantity &&
        getCartLineKey({
          product: line.product,
          modifierOptionIds: item.options.map(({ optionId }) => optionId),
        }) === key
    )

    if (!priced) {
      throw new Error("Invalid price check line")
    }

    return {
      ...line,
      product: {
        ...line.product,
        // the menu refresh advances the locale after descriptions and group names are translated too.
        name: priced.itemName,
        priceTetri: priced.unitPriceTetri,
        modifierGroups: line.product.modifierGroups.map((group) => ({
          ...group,
          options: group.options.map((option) => {
            const current = priced.options.find((item) => item.optionId === option.id)

            return current
              ? { ...option, name: current.optionName, priceDeltaTetri: current.priceDeltaTetri }
              : option
          }),
        })),
      },
    }
  })
}
