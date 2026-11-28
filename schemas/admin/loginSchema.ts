import { z } from "zod"

export const loginSchema = z.strictObject({
  email: z.string().trim().max(254).pipe(z.email()),
  password: z.string().min(1).max(200),
})
