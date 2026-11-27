import { z } from "zod"

import { apiResponse } from "@/api/server/apiResponse"
import { getLocationMenu } from "@/api/server/getLocationMenu"
import { LOCALES } from "@/constants/locales"

export async function GET(
  request: Request,
  context: RouteContext<"/api/locations/[locationId]/menu">
): Promise<Response> {
  return apiResponse(async () => {
    const { locationId } = await context.params
    z.uuid().parse(locationId)
    const locale = z
      .enum(LOCALES)
      .optional()
      .parse(new URL(request.url).searchParams.get("locale") ?? undefined)

    return getLocationMenu(locationId, locale)
  })
}
