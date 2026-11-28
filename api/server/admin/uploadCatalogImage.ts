import "server-only"

import { z } from "zod"

import { ApiError } from "@/api/admin/apiError"
import { itemWriteSchema } from "@/schemas/admin/api/catalogSchema"
import { imageUploadFailureCodeSchema } from "@/schemas/admin/api/imageUploadFailureSchema"
import { publicProductImageURLSchema } from "@/schemas/api/publicProductImageURLSchema"
import type { TCatalogResponse } from "@/types/admin/api/backend"
import type { TBackendClient } from "@/types/admin/api/client"

export const uploadCatalogImage = async (
  client: TBackendClient,
  menuPath: string,
  collection: "items" | "categories",
  id: string,
  image: File
): Promise<TCatalogResponse["imageUploadFailure"]> => {
  const form = new FormData()
  form.set("file", image)

  try {
    await client(
      `${menuPath}/${collection}/${id}/image`,
      z.object({
        imageKey: itemWriteSchema.shape.imageKey.unwrap(),
        imageUrl: publicProductImageURLSchema.nullable(),
      }),
      "POST",
      form
    )
  } catch (error) {
    // the record already exists, so retry against its saved id.
    const code = imageUploadFailureCodeSchema.safeParse(
      error instanceof ApiError ? error.code : null
    )

    return collection === "items"
      ? { itemId: id, code: code.data }
      : { categoryId: id, code: code.data }
  }
}
