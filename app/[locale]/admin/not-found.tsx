import type { ReactElement } from "react"

import ErrorState from "@/components/shared/errors/ErrorState"
import SiteHeader from "@/components/shared/navigation/SiteHeader"

const AdminNotFound = (): ReactElement => {
  return (
    <>
      <SiteHeader />
      <ErrorState kind="notFound" />
    </>
  )
}

export default AdminNotFound
