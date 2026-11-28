import { z } from "zod"

export const imageUploadFailureCodeSchema = z.enum([
  "imageStorageUnconfigured",
  "imageStorageUnavailable",
  "imageBucketInvalid",
  "imageType",
  "imageSize",
])

const code = imageUploadFailureCodeSchema.optional()

export const imageUploadFailureSchema = z.union([
  z.strictObject({ itemId: z.uuid(), code }),
  z.strictObject({ categoryId: z.uuid(), code }),
])
