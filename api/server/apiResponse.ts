import "server-only"

import { ZodError } from "zod"

import { ApiError } from "@/api/apiError"

export const apiResponse = async (operation: () => Promise<unknown>): Promise<Response> => {
  try {
    const result = await operation()

    return result instanceof Response
      ? result
      : Response.json(result, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const status =
      error instanceof ApiError
        ? error.status
        : error instanceof ZodError || error instanceof SyntaxError
          ? 400
          : 503

    return Response.json(
      {
        message:
          status === 400
            ? "Invalid request"
            : status === 404
              ? "Content unavailable"
              : status === 409
                ? "Selection unavailable"
                : "Service unavailable",
      },
      { status, headers: { "Cache-Control": "no-store" } }
    )
  }
}
