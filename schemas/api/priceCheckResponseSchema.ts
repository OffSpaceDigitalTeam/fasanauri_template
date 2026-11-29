import { z } from "zod"

import { LOCALES } from "@/constants/locales"

export const priceCheckResponseSchema = z
  .object({
    locationId: z.uuid(),
    menuId: z.uuid(),
    locale: z.enum(LOCALES),
    currency: z.literal("GEL"),
    foodTotalTetri: z.number().int().nonnegative(),
    items: z.array(
      z.object({
        menuItemId: z.uuid(),
        itemName: z.string().min(1),
        quantity: z.number().int().positive(),
        unitPriceTetri: z.number().int().nonnegative(),
        modifiersTotalTetri: z.number().int().nonnegative(),
        lineTotalTetri: z.number().int().nonnegative(),
        options: z.array(
          z.object({
            optionId: z.uuid(),
            optionName: z.string().min(1),
            priceDeltaTetri: z.number().int().nonnegative(),
          })
        ),
      })
    ),
  })
  .refine(
    (response) =>
      response.items.every(
        (item) =>
          item.modifiersTotalTetri ===
            item.options.reduce((total, option) => total + option.priceDeltaTetri, 0) &&
          item.lineTotalTetri === item.quantity * (item.unitPriceTetri + item.modifiersTotalTetri)
      ) &&
      response.foodTotalTetri ===
        response.items.reduce((total, item) => total + item.lineTotalTetri, 0)
  )
