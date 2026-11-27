import { z } from "zod"

const paginationSchema = z.object({
  limit: z.int().min(1).max(100),
  offset: z.int().min(0).max(2_147_483_647),
  hasMore: z.boolean(),
})

export const backendPageSchema = <T>(
  row: z.ZodType<T>
): z.ZodObject<{ items: z.ZodArray<z.ZodType<T>>; pagination: typeof paginationSchema }> => {
  return z.object({
    items: z.array(row).max(100),
    pagination: paginationSchema,
  })
}
