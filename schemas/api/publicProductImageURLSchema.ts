import { z } from "zod"

export const publicProductImageURLSchema = z
  .url({ protocol: /^https$/, hostname: z.regexes.domain, normalize: true })
  .pipe(
    z
      .string()
      .max(2048)
      .refine((value) => {
        const { username, password, hash } = new URL(value)

        return !username && !password && !hash
      })
  )
