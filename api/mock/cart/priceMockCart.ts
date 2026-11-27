import { ApiError } from "@/api/apiError"
import { getMockMenu } from "@/api/mock/catalog/getMockMenu"
import { validateModifierSelection } from "@/lib/cart/validateModifierSelection"
import { priceCheckRequestSchema } from "@/schemas/api/priceCheckRequestSchema"
import type { IPriceCheckRequest, IPriceCheckResponse } from "@/types/api/cart"

// when the backend is ready, its price check owns this calculation. no order or delivery is created here.
export const priceMockCart = (
  locationId: string,
  request: IPriceCheckRequest
): IPriceCheckResponse => {
  const body = priceCheckRequestSchema.parse(request)
  const menu = getMockMenu(locationId, body.locale)
  const products = menu.categories.flatMap((category) => category.items)
  const items = body.items.map((line) => {
    const product = products.find((item) => item.id === line.menuItemId)

    if (!product || !validateModifierSelection(product.modifierGroups, line.modifierOptionIds)) {
      throw new ApiError(409, "Cart selection unavailable")
    }

    const options = product.modifierGroups
      .flatMap((group) => group.options)
      .filter((option) => line.modifierOptionIds.includes(option.id))
      .map((option) => ({
        optionId: option.id,
        optionName: option.name,
        priceDeltaTetri: option.priceDeltaTetri,
      }))

    const modifiersTotalTetri = options.reduce((total, option) => total + option.priceDeltaTetri, 0)

    return {
      menuItemId: product.id,
      itemName: product.name,
      quantity: line.quantity,
      unitPriceTetri: product.priceMinor,
      modifiersTotalTetri,
      lineTotalTetri: (product.priceMinor + modifiersTotalTetri) * line.quantity,
      options,
    }
  })

  return {
    locationId,
    menuId: menu.menuId,
    locale: menu.locale,
    currency: "GEL",
    items,
    foodTotalTetri: items.reduce((total, item) => total + item.lineTotalTetri, 0),
  }
}
