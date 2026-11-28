import { Suspense } from "react"
import type { ReactElement } from "react"
import { redirect } from "next/navigation"
import { getLocale } from "next-intl/server"

import AdminLoginSkeleton from "@/components/admin/auth/AdminLoginSkeleton"
import LoginScreen from "@/components/admin/auth/LoginScreen"
import { getPathname } from "@/i18n/adminNavigation"
import { getSessionCompany } from "@/lib/admin/auth/getSessionCompany"

const StaffEntry = async (): Promise<ReactElement> => {
  const company = await getSessionCompany()

  if (company) {
    const locale = await getLocale()
    redirect(getPathname({ locale, href: `/admin/${company.id}` }))
  }

  return <LoginScreen />
}

const AdminEntryPage = (): ReactElement => {
  return (
    <Suspense fallback={<AdminLoginSkeleton />}>
      <StaffEntry />
    </Suspense>
  )
}

export default AdminEntryPage
