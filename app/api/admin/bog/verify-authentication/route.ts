import { ApiError } from "@/api/admin/apiError"
import { assertSameOrigin } from "@/api/server/admin/assertSameOrigin"
import { verifyBogAuthentication } from "@/api/server/admin/verifyBogAuthentication"

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
}

export const POST = async (request: Request): Promise<Response> => {
  try {
    assertSameOrigin(request)

    return Response.json(await verifyBogAuthentication(), { headers })
  } catch (error) {
    const safe = error instanceof ApiError ? error : new ApiError(503, "apiUnavailable")

    return Response.json({ code: safe.code }, { status: safe.status, headers })
  }
}
