import { ApiError } from "@/api/apiError"
import { priceCheckRequestSchema } from "@/schemas/api/priceCheckRequestSchema"
import { priceCheckResponseSchema } from "@/schemas/api/priceCheckResponseSchema"
import type { IPriceCheckRequest, IPriceCheckResponse } from "@/types/api/cart"

export const priceCheckCart = async (
  locationId: string,
  request: IPriceCheckRequest
): Promise<IPriceCheckResponse> => {
  const response = await fetch(
    `/api/locations/${encodeURIComponent(locationId)}/cart/price-check`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(priceCheckRequestSchema.parse(request)),
      cache: "no-store",
    }
  )

  if (!response.ok) {
    throw new ApiError(response.status, "Cart price check failed")
  }

  const data: unknown = await response.json()

  return priceCheckResponseSchema.parse(data)
}
