"use client"

import { catalogContext } from "@/lib/catalog/catalogContext"
import type { ICatalogContext } from "@/types/catalog"
import type { ReactElement, ReactNode } from "react"
interface IProps {
  value: Promise<ICatalogContext | null>
  children: ReactNode
}
const CatalogProvider = ({ value, children }: IProps): ReactElement => {
  return <catalogContext.Provider value={value}>{children}</catalogContext.Provider>
}

export default CatalogProvider
