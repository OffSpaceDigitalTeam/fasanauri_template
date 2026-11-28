"use client"

import { createContext } from "react"
import type { StoreApi } from "zustand/vanilla"
import type { ICompanyContext } from "@/types/admin/companyContext"

export const CompanyContext = createContext<StoreApi<ICompanyContext> | null>(null)
