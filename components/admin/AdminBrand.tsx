"use client"

import type { ReactElement } from "react"
import BrandLogo from "@/components/shared/navigation/BrandLogo"
import { useCompany } from "@/hooks/admin/useCompany"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"
import { Link } from "@/i18n/adminNavigation"

const AdminBrand = (): ReactElement => {
  const { company } = useCompany()
  const { location } = useCompanyScope()

  return (
    <Link
      href={{ pathname: `/admin/${company.id}`, query: location ? { place: location.id } : {} }}
      className="flex min-w-0 items-center gap-2 text-base font-semibold tracking-tight sm:text-xl"
    >
      <BrandLogo className="size-8 shrink-0 text-foreground sm:size-10" />
      <span className="truncate">{company.name}</span>
    </Link>
  )
}

export default AdminBrand
