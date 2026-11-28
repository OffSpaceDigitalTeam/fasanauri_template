import { ApiError } from "@/api/admin/apiError"
import { readRequestBytes } from "@/api/server/admin/readRequestBytes"

export const readJsonBody = async (request: Request): Promise<unknown> => {
  const bytes = await readRequestBytes(request, 65536)

  try {
    const body: unknown = JSON.parse(new TextDecoder().decode(bytes))

    return body
  } catch {
    throw new ApiError(400, "apiValidation")
  }
}
