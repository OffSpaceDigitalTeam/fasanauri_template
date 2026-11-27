"use client"

import { useOptionalCatalog } from "@/hooks/useOptionalCatalog"
import type { ICatalogContext } from "@/types/catalog"

export const useCatalog = (): ICatalogContext => {
  const catalog = useOptionalCatalog()

  if (!catalog) {
    throw new Error("Catalog provider is required")
  }

  return catalog
}
