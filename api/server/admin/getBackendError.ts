import { ApiError } from "@/api/admin/apiError"
import type { IApiIssue } from "@/types/admin/api/backend"

const codes: Record<number, string> = {
  400: "apiValidation",
  401: "apiUnauthorized",
  403: "apiForbidden",
  404: "apiNotFound",
  409: "apiConflict",
  429: "apiRateLimit",
}

const storageErrors = new Map([
  ["R2 image storage is not configured", "imageStorageUnconfigured"],
  ["Restaurant slug cannot form a valid R2 bucket name", "imageBucketInvalid"],
  ["Image upload failed", "imageStorageUnavailable"],
])

export const getBackendError = (
  status: number,
  staffRequest: boolean,
  message?: string,
  issues?: IApiIssue[],
  imageUpload = false
): ApiError => {
  if (staffRequest && imageUpload) {
    const storageError = status === 503 && message ? storageErrors.get(message) : undefined

    if (storageError) {
      return new ApiError(status, storageError)
    }

    if (status === 413) {
      return new ApiError(status, "imageSize")
    }

    if (status === 400 && message === "Only JPEG, PNG, and WebP images are supported") {
      return new ApiError(status, "imageType")
    }
  }

  if (status === 403 && staffRequest) {
    if (message === "No active staff membership for this restaurant") {
      return new ApiError(status, "apiMembershipRequired", issues)
    }

    if (message === "Owner role required") {
      return new ApiError(status, "apiOwnerRequired", issues)
    }
  }

  return new ApiError(status, codes[status] ?? "apiUnavailable", issues)
}
