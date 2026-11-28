import type { ReactElement } from "react"

import SiteHeader from "@/components/shared/navigation/SiteHeader"

const AdminPublicLayout = ({ children }: LayoutProps<"/[locale]/admin">): ReactElement => {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  )
}

export default AdminPublicLayout
