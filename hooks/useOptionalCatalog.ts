"use client"

import { use, useContext } from "react"
import { catalogContext } from "@/lib/catalog/catalogContext"
import type { ICatalogContext } from "@/types/catalog"

export const useOptionalCatalog = (): ICatalogContext | null => {
  const catalog = useContext(catalogContext)

  return catalog ? use(catalog) : null
}
