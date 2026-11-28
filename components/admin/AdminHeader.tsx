import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import AdminNavigation from "@/components/admin/AdminNavigation"
import LocationSwitcher from "@/components/admin/LocationSwitcher"
import AdminBrand from "@/components/admin/AdminBrand"
import SignOutButton from "@/components/admin/SignOutButton"
import StorefrontButton from "@/components/admin/StorefrontButton"
import HeaderControls from "@/components/shared/navigation/HeaderControls"

const AdminHeader = (): ReactElement => {
  const t = useTranslations("Common")

  return (
    <header
      data-admin-header
      className="sticky top-0 z-45 border-b bg-background"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        {t("skipToContent")}
      </a>
      <div className="site-container grid min-h-18 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-2.5 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-6">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <AdminBrand />
          <LocationSwitcher />
        </div>
        <div className="order-3 col-span-2 flex min-w-0 items-center justify-between gap-2 border-t pt-2 xl:order-2 xl:col-span-1 xl:justify-center xl:gap-4 xl:border-0 xl:pt-0">
          <AdminNavigation />
        </div>
        <HeaderControls className="order-2 ml-auto justify-end xl:order-3">
          <SignOutButton />
          <StorefrontButton />
        </HeaderControls>
      </div>
    </header>
  )
}

export default AdminHeader
