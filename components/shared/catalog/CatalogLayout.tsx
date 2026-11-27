import { getCatalogContext } from "@/api/server/getCatalogContext"
import { ApiError } from "@/api/apiError"
import CatalogProvider from "@/components/shared/catalog/CatalogProvider"
import type { ICatalogContext } from "@/types/catalog"
import type { ReactElement, ReactNode } from "react"
interface IProps {
  children: ReactNode
}
const readCatalog = async (): Promise<ICatalogContext | null> => {
  try {
    return await getCatalogContext()
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error
    }

    // unavailable catalog data removes catalog controls without replacing it with fixtures.
    return null
  }
}

const CatalogLayout = ({ children }: IProps): ReactElement => {
  return <CatalogProvider value={readCatalog()}>{children}</CatalogProvider>
}

export default CatalogLayout
