"use client"

import { useSearchParams } from "next/navigation"

import { useCompany } from "@/hooks/admin/useCompany"
import { resolveCompanyScope } from "@/lib/admin/company/resolveCompanyScope"
import type { ICompanyScope } from "@/types/admin/company"

export const useCompanyScope = (): ICompanyScope => {
  const { company } = useCompany()
  const params = useSearchParams()

  return resolveCompanyScope(company, params.get("place"))
}
