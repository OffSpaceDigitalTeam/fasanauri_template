import { ApiError } from "@/api/admin/apiError"
import { readRequestBytes } from "@/api/server/admin/readRequestBytes"
import { MAX_PRODUCT_IMAGE_BYTES } from "@/constants/admin/productImage"
import { normalizeProductImage } from "@/lib/admin/products/normalizeProductImage"
import { mutationSchema } from "@/schemas/admin/api/mutationSchema"
import type { TCatalogMutation } from "@/types/admin/api/backend"

interface ICatalogImageCommand {
  command: Extract<
    TCatalogMutation,
    { operation: "createItem" | "updateItem" | "createCategory" | "updateCategory" }
  >
  image: File
}

export const readCatalogImageCommand = async (request: Request): Promise<ICatalogImageCommand> => {
  const maxCommandBytes = 65536
  const bytes = await readRequestBytes(request, MAX_PRODUCT_IMAGE_BYTES + maxCommandBytes + 4096)
  const contentType = request.headers.get("content-type") ?? ""
  const form = await new Response(bytes, { headers: { "content-type": contentType } })
    .formData()
    .catch(() => {
      throw new ApiError(400, "apiValidation")
    })

  const image = form.get("file")
  const payload = form.get("command")

  if (!(image instanceof File) || typeof payload !== "string" || [...form.keys()].length !== 2) {
    throw new ApiError(400, "apiValidation")
  }

  if (new TextEncoder().encode(payload).length > maxCommandBytes) {
    throw new ApiError(413, "apiValidation")
  }

  const upload = await normalizeProductImage(image)

  if ("error" in upload) {
    throw new ApiError(upload.error === "imageSize" ? 413 : 400, upload.error)
  }

  let value: unknown

  try {
    value = JSON.parse(payload)
  } catch {
    throw new ApiError(400, "apiValidation")
  }

  const command = mutationSchema.parse(value)

  if (
    command.operation !== "createItem" &&
    command.operation !== "updateItem" &&
    command.operation !== "createCategory" &&
    command.operation !== "updateCategory"
  ) {
    throw new ApiError(400, "apiValidation")
  }

  if (command.operation === "updateCategory" && command.data.removeImage) {
    throw new ApiError(400, "apiValidation")
  }

  return { command, image: upload.file }
}
