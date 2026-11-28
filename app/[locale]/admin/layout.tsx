import type { Metadata } from "next"
import type { ReactElement } from "react"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin")
  const common = await getTranslations("Common")

  return {
    title: `${common("brand")} · ${t("admin")}`,
    robots: { index: false, follow: false },
  }
}

const AdminLayout = ({ children }: LayoutProps<"/[locale]/admin">): ReactElement => {
  return <>{children}</>
}

export default AdminLayout
