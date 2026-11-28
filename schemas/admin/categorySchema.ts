import { z } from "zod"

const labelSchema = z.string().trim().min(1, "categoryRequired").max(200, "nameTooLong")

export const categorySchema = z.object({
  translations: z.object({ ka: labelSchema, en: labelSchema, ru: labelSchema }),
})
