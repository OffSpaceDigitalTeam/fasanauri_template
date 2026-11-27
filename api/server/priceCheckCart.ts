import "server-only"

import { z } from "zod"

import { backendRequest } from "@/api/server/backendRequest"
import { priceMockCart } from "@/api/mock/cart/priceMockCart"
import { priceCheckRequestSchema } from "@/schemas/api/priceCheckRequestSchema"
import { priceCheckResponseSchema } from "@/schemas/api/priceCheckResponseSchema"
import type { IPriceCheckResponse } from "@/types/api/cart"

export const priceCheckCart = async (
  locationId: string,
  input: unknown
): Promise<IPriceCheckResponse> => {
  z.uuid().parse(locationId)
  const body = priceCheckRequestSchema.parse(input)

  return backendRequest(
    `/locations/${locationId}/cart/price-check`,
    priceCheckResponseSchema,
    () => priceMockCart(locationId, body),
    body
  )
}
