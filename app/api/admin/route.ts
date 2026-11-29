import { z } from "zod"
import { revalidateTag } from "next/cache"
import { getAdminContext } from "@/api/server/admin/getAdminContext"
import { getItemModificationScope } from "@/api/server/admin/getItemModificationScope"
import { assertSameOrigin } from "@/api/server/admin/assertSameOrigin"
import { performCatalogMutation } from "@/api/server/admin/performCatalogMutation"
import { ApiError } from "@/api/admin/apiError"
import { readMenuCatalog } from "@/api/server/admin/readMenuCatalog"
import { readAdminItemPage } from "@/api/server/admin/readAdminItemPage"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { mutationSchema } from "@/schemas/admin/api/mutationSchema"
import { readJsonBody } from "@/api/server/admin/readJsonBody"
import { readCatalogImageCommand } from "@/api/server/admin/readCatalogImageCommand"
import { readModifierOptions } from "@/api/server/admin/readModifierOptions"
import { searchAdminItems } from "@/api/server/admin/searchAdminItems"
import { LOCALES } from "@/constants"
import { STOREFRONT_MENU_CACHE_TAG } from "@/constants/catalogCache"

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
}

const offsetSchema = z
  .string()
  .regex(/^(0|[1-9]\d*)$/)
  .transform(Number)
  .pipe(z.int().min(0).max(2_147_483_647).multipleOf(ADMIN_ITEM_BATCH_SIZE))

const failure = (error: unknown): Response => {
  if (error instanceof z.ZodError) {
    return Response.json(
      {
        code: "apiValidation",
        issues: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400, headers }
    )
  }

  const safe = error instanceof ApiError ? error : new ApiError(503, "apiUnavailable")

  return Response.json({ code: safe.code, issues: safe.issues }, { status: safe.status, headers })
}

export const GET = async (request: Request): Promise<Response> => {
  try {
    const context = await getAdminContext()
    const params = new URL(request.url).searchParams
    const menuId = z.uuid().parse(params.get("menuId"))
    const offset = offsetSchema.parse(params.get("offset") ?? "0")

    if (!context.menus.some((menu) => menu.id === menuId)) {
      throw new ApiError(404, "apiNotFound")
    }

    if (params.has("search")) {
      const query = z.string().trim().max(100).parse(params.get("search"))
      const locale = z.enum(LOCALES).parse(params.get("locale"))
      const categoryId = z
        .uuid()
        .optional()
        .parse(params.get("categoryId") ?? undefined)

      const page = await searchAdminItems(context, menuId, {
        query,
        locale,
        categoryId,
        offset,
        signal: request.signal,
      })

      return Response.json(page, { headers })
    }

    if (params.has("groupId")) {
      const groupId = z.uuid().parse(params.get("groupId"))
      const itemId = z
        .uuid()
        .optional()
        .parse(params.get("itemId") ?? undefined)

      if (itemId) {
        const [scope, options] = await Promise.all([
          getItemModificationScope(context, menuId, itemId, groupId),
          readModifierOptions(context, menuId, groupId),
        ])

        return Response.json({ ...scope, options }, { headers })
      }

      return Response.json(await readModifierOptions(context, menuId, groupId), { headers })
    }

    if (offset > 0) {
      return Response.json(await readAdminItemPage(context, menuId, offset, request.signal), {
        headers,
      })
    }

    return Response.json(
      await readMenuCatalog(context, menuId, readAdminItemPage(context, menuId, offset)),
      { headers }
    )
  } catch (error) {
    return failure(error)
  }
}

export const POST = async (request: Request): Promise<Response> => {
  try {
    const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()
    const upload = contentType === "multipart/form-data"
    assertSameOrigin(request, upload ? contentType : "application/json")
    const context = await getAdminContext()

    if (upload && context.role !== "owner") {
      throw new ApiError(403, "apiOwnerRequired")
    }

    const { command, image } = upload
      ? await readCatalogImageCommand(request)
      : { command: mutationSchema.parse(await readJsonBody(request)), image: undefined }

    const offset = offsetSchema.parse(new URL(request.url).searchParams.get("offset") ?? "0")
    const result = await performCatalogMutation(context, command, offset, image)
    revalidateTag(STOREFRONT_MENU_CACHE_TAG, { expire: 0 })

    return Response.json(result, { headers })
  } catch (error) {
    if (
      error instanceof ApiError &&
      ["apiSavedReload", "apiMutationUncertain"].includes(error.code)
    ) {
      revalidateTag(STOREFRONT_MENU_CACHE_TAG, { expire: 0 })
    }

    return failure(error)
  }
}
