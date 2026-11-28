import { Suspense } from "react"
import type { ReactElement } from "react"
import type { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"

import CartRuntime from "@/components/features/cart/CartRuntime"
import CatalogLayout from "@/components/shared/catalog/CatalogLayout"
import SiteFooter from "@/components/shared/navigation/SiteFooter"
import SiteHeader from "@/components/shared/navigation/SiteHeader"
import SiteShellLoading from "@/components/shared/navigation/SiteShellLoading"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = await getTranslations({ locale, namespace: "Metadata" })
  const common = await getTranslations({ locale, namespace: "Common" })

  return {
    title: t("title"),
    description: t("description"),
    applicationName: common("brand"),
    manifest: `/${locale}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: common("brand"), statusBarStyle: "default" },
    icons: { icon: "/icon.svg", apple: "/icons/apple-touch-icon.png" },
  }
}

const StorefrontLayout = ({ children }: LayoutProps<"/[locale]">): ReactElement => {
  return (
    <CatalogLayout>
      <Suspense>
        <CartRuntime />
      </Suspense>
      <div className="flex min-h-svh flex-col">
        <Suspense fallback={<SiteShellLoading />}>
          <SiteHeader />
        </Suspense>
        {children}
      </div>
      <SiteFooter />
    </CatalogLayout>
  )
}

export default StorefrontLayout
