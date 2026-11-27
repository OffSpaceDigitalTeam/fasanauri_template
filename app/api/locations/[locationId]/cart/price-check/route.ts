import { z } from "zod"

import { proxyOffspace } from "@/api/server/proxyOffspace"
import { priceCheckRequestSchema } from "@/schemas/api/priceCheckRequestSchema"
import { apiResponse } from "@/api/server/apiResponse"
import { priceCheckCart } from "@/api/server/priceCheckCart"

export async function POST(
  request: Request,
  context: RouteContext<"/api/locations/[locationId]/cart/price-check">
): Promise<Response> {
  return apiResponse(async () => {
    const { locationId } = await context.params
    z.uuid().parse(locationId)
    const body = priceCheckRequestSchema.parse(await request.json())

    return proxyOffspace(
      `/locations/${locationId}/cart/price-check`,
      () => priceCheckCart(locationId, body),
      body
    )
  })
}
