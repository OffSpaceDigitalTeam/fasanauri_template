import { z } from "zod"
import { LOCALES } from "@/constants/locales"
import { locationMenuSchema } from "@/schemas/api/locationMenuSchema"

export const productSchema = locationMenuSchema.shape.categories.element.shape.items.element
  .omit({ priceMinor: true })
  .extend({
    priceTetri: z.number().int().nonnegative(),
    categoryId: z.uuid(),
    locationId: z.uuid(),
    locale: z.enum(LOCALES),
    imageURL: z
      .string()
      .refine((url) => url.startsWith("/_next/static/media/") || url.startsWith("/images/")),
  })
  .strict()
