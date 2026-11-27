import { z } from "zod"

import { LOCALES } from "@/constants/locales"
import { MAX_CART_OPTIONS_PER_LINE } from "@/constants/menu/menu"

export const priceCheckRequestSchema = z.strictObject({
  locale: z.enum(LOCALES).optional(),
  items: z
    .array(
      z.strictObject({
        menuItemId: z.uuid(),
        quantity: z.number().int().positive().max(2147483647),
        modifierOptionIds: z
          .array(z.uuid())
          .max(MAX_CART_OPTIONS_PER_LINE)
          .refine((ids) => new Set(ids).size === ids.length),
      })
    )
    .min(1)
    .max(100),
})
