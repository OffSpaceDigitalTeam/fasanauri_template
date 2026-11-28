"use client"

import { useState } from "react"
import type { ReactElement, ReactNode } from "react"
import { CompanyContext } from "@/lib/admin/company/companyContext"
import { createCompanyStore } from "@/lib/admin/company/createCompanyStore"
import type { ICompany } from "@/types/admin/company"

interface IProps {
  company: ICompany
  children: ReactNode
}

const CompanyProvider = ({ company, children }: IProps): ReactElement => {
  const [store, setStore] = useState(() => createCompanyStore(company))
  const { locationsByMenu } = store.getState()

  // fast refresh can retain an earlier catalog store shape during development.
  if (!locationsByMenu) {
    setStore(createCompanyStore(company))
  }

  return <CompanyContext value={store}>{children}</CompanyContext>
}

export default CompanyProvider
