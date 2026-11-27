import { z } from "zod"
import { MAX_CART_LINES, MAX_CART_OPTIONS_PER_LINE, MAX_CART_QUANTITY } from "@/constants"
import { productSchema } from "@/schemas/menu/productSchema"
import { validateModifierSelection } from "@/lib/cart/validateModifierSelection"

export const cartStorageSchema = z
  .array(
    z
      .strictObject({
        product: productSchema,
        modifierOptionIds: z.array(z.uuid()).max(MAX_CART_OPTIONS_PER_LINE),
        quantity: z.number().int().min(1).max(MAX_CART_QUANTITY),
      })
      .refine((line) =>
        validateModifierSelection(line.product.modifierGroups, line.modifierOptionIds)
      )
  )
  .max(MAX_CART_LINES)
  .refine((lines) => new Set(lines.map((line) => line.product.locationId)).size <= 1)
