import "server-only"

import { z } from "zod"
import type { BogRuntimeCredentials } from "@offspacedigital/api-client"

import { ApiError } from "@/api/admin/apiError"

const bogRuntimeCredentialsSchema = z.strictObject({
  environment: z.enum(["sandbox", "production"]),
  merchantId: z.string().trim().min(1).max(200),
  clientId: z
    .string()
    .min(1)
    .max(4096)
    .refine((value) => value.trim() === value),
  clientSecret: z
    .string()
    .min(1)
    .max(4096)
    .refine((value) => value.trim() === value),
})

export const getBogRuntimeCredentials = (): BogRuntimeCredentials => {
  const result = bogRuntimeCredentialsSchema.safeParse({
    environment: process.env.BOG_ENVIRONMENT,
    merchantId: process.env.BOG_MERCHANT_ID,
    clientId: process.env.BOG_CLIENT_ID,
    clientSecret: process.env.BOG_CLIENT_SECRET,
  })

  if (!result.success) {
    throw new ApiError(503, "apiConfiguration")
  }

  return result.data
}
