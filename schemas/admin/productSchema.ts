import { z } from "zod"

import { MAX_PRICE_TETRI, PRICE_REGEX } from "@/constants/admin/validation"

export const createProductSchema = (
  categoryIDs: string[]
): z.ZodObject<{
  name: z.ZodString
  description: z.ZodString
  categoryId: z.ZodString
  price: z.ZodString
}> =>
  z.object({
    name: z.string().trim().min(1, "required").max(200, "nameTooLong"),
    description: z.string().trim().max(4000, "descriptionTooLong"),
    categoryId: z.string().refine((value) => categoryIDs.includes(value), "invalidCategory"),
    price: z
      .string()
      .trim()
      .regex(PRICE_REGEX, "invalidPrice")
      .refine((value) => Number(value) <= MAX_PRICE_TETRI / 100, "priceTooHigh"),
  })
