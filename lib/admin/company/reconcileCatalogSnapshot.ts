import { mapCompany } from "@/lib/admin/company/mapCompany"
import type { TCatalogResponse } from "@/types/admin/api/backend"
import type { ICompanyContext } from "@/types/admin/companyContext"

export const reconcileCatalogSnapshot = (
  state: ICompanyContext,
  menuId: string,
  result: TCatalogResponse,
  updateScope: boolean
): Partial<ICompanyContext> => {
  // availability is authoritative only for locations on the requested menu.
  const menuLocations = result.locations.filter((location) => location.menuId === menuId)

  return {
    catalogs: { ...state.catalogs, [menuId]: result.menu },
    pagination: { ...state.pagination, [menuId]: result.pagination },
    locationsByMenu: { ...state.locationsByMenu, [menuId]: menuLocations },
    ...(updateScope && {
      company: mapCompany(state.company, result.locations, result.menus, state.company.role),
    }),
  }
}
