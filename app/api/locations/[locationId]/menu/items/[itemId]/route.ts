import { z } from "zod"
import { apiResponse } from "@/api/server/apiResponse"
import { getLocationMenuItem } from "@/api/server/getLocationMenuItem"
import { LOCALES } from "@/constants/locales"

export async function GET(
  request: Request,
  context: RouteContext<"/api/locations/[locationId]/menu/items/[itemId]">
): Promise<Response> {
  return apiResponse(async () => {
    const { locationId, itemId } = await context.params
    const locale = z.enum(LOCALES).parse(new URL(request.url).searchParams.get("locale"))

    return getLocationMenuItem(locationId, itemId, locale)
  })
}
