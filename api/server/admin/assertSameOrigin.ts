import { ApiError } from "@/api/admin/apiError"

export const assertSameOrigin = (request: Request, contentType = "application/json"): void => {
  const origin = request.headers.get("origin")
  const expected = new URL(request.url).origin

  if (!origin || origin !== expected || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new ApiError(403, "apiForbidden")
  }

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== contentType) {
    throw new ApiError(415, "apiValidation")
  }
}
