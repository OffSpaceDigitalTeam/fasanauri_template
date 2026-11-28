import type { TCatalogMutation } from "@/types/admin/api/backend"

export const IMAGE_UPLOAD_NOTICE_DURATION = 20_000

export const CATALOG_MUTATION_TOAST = {
  availability: "availabilityUpdateFailed",
  menuAvailability: "availabilityUpdateFailed",
  createItem: "productSaveFailed",
  updateItem: "productSaveFailed",
  createCategory: "categorySaveFailed",
  updateCategory: "categorySaveFailed",
} as const satisfies Partial<Record<TCatalogMutation["operation"], string>>
