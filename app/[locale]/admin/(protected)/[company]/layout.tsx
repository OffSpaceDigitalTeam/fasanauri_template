import { Suspense } from "react"
import type { ReactElement } from "react"
import { redirect } from "next/navigation"
import { getLocale } from "next-intl/server"

import AdminHeader from "@/components/admin/AdminHeader"
import AdminLoginSkeleton from "@/components/admin/auth/AdminLoginSkeleton"
import CompanyProvider from "@/components/admin/CompanyProvider"
import HeaderMetrics from "@/components/admin/HeaderMetrics"
import SiteHeader from "@/components/shared/navigation/SiteHeader"
import { getSessionCompany } from "@/lib/admin/auth/getSessionCompany"
import { getPathname } from "@/i18n/adminNavigation"

const CompanyWorkspace = async ({
  children,
  params,
}: LayoutProps<"/[locale]/admin/[company]">): Promise<ReactElement> => {
  const [{ company: companyID }, company, locale] = await Promise.all([
    params,
    getSessionCompany(),
    getLocale(),
  ])

  if (!company) {
    redirect(getPathname({ locale, href: "/admin" }))
  }

  if (company.id !== companyID) {
    redirect(getPathname({ locale, href: `/admin/${company.id}` }))
  }

  return (
    <CompanyProvider
      key={`${company.id}:${company.role}`}
      company={company}
    >
      <HeaderMetrics />
      <div className="min-h-svh bg-muted/30">
        <AdminHeader />
        <main
          id="main-content"
          className="site-container py-8 has-data-[menu-workspace]:pt-4 sm:py-12 sm:has-data-[menu-workspace]:pt-6"
        >
          {children}
        </main>
      </div>
    </CompanyProvider>
  )
}

const CompanyLayout = (props: LayoutProps<"/[locale]/admin/[company]">): ReactElement => {
  return (
    <Suspense
      fallback={
        <>
          <SiteHeader />
          <AdminLoginSkeleton />
        </>
      }
    >
      <CompanyWorkspace {...props} />
    </Suspense>
  )
}

export default CompanyLayout
