"use client"

import { useContext } from "react"
import { useStore } from "zustand"
import { CompanyContext } from "@/lib/admin/company/companyContext"
import type { ICompanyContext } from "@/types/admin/companyContext"

export const useCompany = (): ICompanyContext => {
  const store = useContext(CompanyContext)

  if (!store) {
    throw new Error("CompanyProvider is required")
  }

  return useStore(store)
}
