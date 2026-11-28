import { z } from "zod"
import { LOCALES } from "@/constants/locales"
import { locationMenuSchema } from "@/schemas/api/locationMenuSchema"
import { publicProductImageURLSchema } from "@/schemas/api/publicProductImageURLSchema"

export const productSchema = locationMenuSchema.shape.categories.element.shape.items.element
  .omit({ priceMinor: true })
  .extend({
    priceTetri: z.number().int().nonnegative(),
    categoryId: z.uuid(),
    locationId: z.uuid(),
    locale: z.enum(LOCALES),
    imageURL: z.union([
      publicProductImageURLSchema,
      z
        .string()
        .refine((url) => url.startsWith("/_next/static/media/") || url.startsWith("/images/")),
    ]),
  })
  .strict()
  .refine(
    ({ id, imageKey, imageURL }) => {
      if (!imageURL.startsWith("https://")) {
        return true
      }

      const { pathname } = new URL(imageURL)

      return (
        imageKey !== null &&
        pathname === `/${imageKey}` &&
        ["jpg", "png", "webp"].some((extension) => imageKey.endsWith(`-${id}.${extension}`))
      )
    },
    { path: ["imageURL"] }
  )
