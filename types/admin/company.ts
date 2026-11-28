import type { TLocale } from "@/types/locale"

export type TLocalizedText = Record<TLocale, string>
export type TStaffRole = "owner" | "staff"

export interface ICompanyMenu {
  id: string
  name: TLocalizedText
}

export interface ICompanyLocation {
  id: string
  imageURL?: string
  name: TLocalizedText
  menuId: string | null
}

export interface ICompany {
  id: string
  name: string
  role: TStaffRole
  locations: ICompanyLocation[]
  menus: ICompanyMenu[]
}

export interface ICompanyScope {
  location: ICompanyLocation | null
  menu: ICompanyMenu | null
  sharedLocations: ICompanyLocation[]
}
