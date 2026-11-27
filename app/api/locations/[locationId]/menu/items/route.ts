import { z } from "zod"
import { apiResponse } from "@/api/server/apiResponse"
import { getLocationMenuItems } from "@/api/server/getLocationMenuItems"
import { searchLocationMenuItems } from "@/api/server/searchLocationMenuItems"
import { LOCALES } from "@/constants/locales"

const offsetSchema = z
  .string()
  .regex(/^(0|[1-9]\d*)$/)
  .transform(Number)
  .pipe(z.int().min(0).max(2_147_483_647))

export async function GET(
  request: Request,
  context: RouteContext<"/api/locations/[locationId]/menu/items">
): Promise<Response> {
  return apiResponse(async () => {
    const params = new URL(request.url).searchParams
    const locationId = z.uuid().parse((await context.params).locationId)
    const locale = z.enum(LOCALES).parse(params.get("locale"))
    const offset = offsetSchema.parse(params.get("offset") ?? "0")
    const categoryId = z
      .uuid()
      .optional()
      .parse(params.get("categoryId") ?? undefined)

    if (params.has("search")) {
      const search = z.string().trim().min(1).max(100).parse(params.get("search"))

      return searchLocationMenuItems({
        locationId,
        locale,
        search,
        categoryId,
        offset,
        signal: request.signal,
      })
    }

    return getLocationMenuItems(locationId, locale, offset, categoryId)
  })
}
