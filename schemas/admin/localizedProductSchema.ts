import { z } from "zod"
import { createProductSchema } from "@/schemas/admin/productSchema"

const textSchema = z.object({
  name: z.string().trim().min(1, "required").max(200, "nameTooLong"),
  description: z.string().trim().max(4000, "descriptionTooLong"),
})

const translationsSchema = z.object({ ka: textSchema, en: textSchema, ru: textSchema })

export const createLocalizedProductSchema = (
  categoryIDs: string[]
): z.ZodObject<{
  categoryId: z.ZodString
  price: z.ZodString
  available: z.ZodBoolean
  translations: typeof translationsSchema
}> =>
  createProductSchema(categoryIDs).omit({ name: true, description: true }).extend({
    available: z.boolean(),
    translations: translationsSchema,
  })
