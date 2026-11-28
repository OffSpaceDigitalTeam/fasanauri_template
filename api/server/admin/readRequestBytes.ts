import { ApiError } from "@/api/admin/apiError"

export const readRequestBytes = async (
  request: Request,
  maximumBytes: number
): Promise<Uint8Array<ArrayBuffer>> => {
  const reader = request.body?.getReader()

  if (!reader) {
    throw new ApiError(400, "apiValidation")
  }

  const chunks: Uint8Array[] = []
  let size = 0

  try {
    for (;;) {
      const { done, value } = await reader.read()

      if (done) {
        break
      }

      size += value.length

      if (size > maximumBytes) {
        await reader.cancel().catch(() => undefined)
        throw new ApiError(413, "apiValidation")
      }

      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const bytes = new Uint8Array(size)
  let offset = 0

  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }

  return bytes
}
