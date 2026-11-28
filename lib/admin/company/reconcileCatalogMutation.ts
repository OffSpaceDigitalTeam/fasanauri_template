import { ApiError } from "@/api/admin/apiError"
import { applyAvailabilityOverride } from "@/lib/admin/company/applyAvailabilityOverride"
import { reconcileCatalogSnapshot } from "@/lib/admin/company/reconcileCatalogSnapshot"
import type { TCatalogRequestResult } from "@/types/admin/api/backend"
import type { ICompanyContext } from "@/types/admin/companyContext"

export const reconcileCatalogMutation = (
  state: ICompanyContext,
  menuId: string,
  result: TCatalogRequestResult,
  updateScope: boolean
): Partial<ICompanyContext> => {
  if ("available" in result) {
    return {
      locationsByMenu: {
        ...state.locationsByMenu,
        [menuId]: applyAvailabilityOverride(state.locationsByMenu[menuId] ?? [], result),
      },
    }
  }

  if ("modifierGroups" in result) {
    const menu = state.catalogs[menuId]

    if (!menu) {
      throw new ApiError(503, "apiSavedReload")
    }

    return {
      catalogs: { ...state.catalogs, [menuId]: { ...menu, modifierGroups: result.modifierGroups } },
    }
  }

  return reconcileCatalogSnapshot(state, menuId, result, updateScope)
}
