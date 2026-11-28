import type { TCatalogDialog } from "@/types/admin/catalogDialog"

export const reopenCatalogDialog = (
  current: TCatalogDialog | null,
  requested: TCatalogDialog
): TCatalogDialog => {
  if (
    current?.kind === "category" &&
    requested.kind === "category" &&
    current.category?.id === requested.category?.id
  ) {
    return current
  }

  if (
    current?.kind === "product" &&
    requested.kind === "product" &&
    current.product?.id === requested.product?.id &&
    (current.editing || !requested.editing)
  ) {
    return current
  }

  return requested
}
