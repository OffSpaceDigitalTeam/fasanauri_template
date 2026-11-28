import type { ICompany, ICompanyScope } from "@/types/admin/company"

export const resolveCompanyScope = (
  company: ICompany,
  locationID?: string | null
): ICompanyScope => {
  const location =
    company.locations.find((item) => item.id === locationID) ?? company.locations[0] ?? null

  const menu = company.menus.find((item) => item.id === location?.menuId) ?? null
  const sharedLocations = menu ? company.locations.filter((item) => item.menuId === menu.id) : []

  return { location, menu, sharedLocations }
}
