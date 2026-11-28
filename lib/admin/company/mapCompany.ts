import type { ICompany, TLocalizedText } from "@/types/admin/company"
import type { IAdminContext } from "@/types/admin/api/adminContext"
import type { TMenuSummary } from "@/types/admin/api/backend"

const localizeLabel = (name: string): TLocalizedText => ({ ka: name, en: name, ru: name })

export const mapCompany = (
  restaurant: Pick<ICompany, "id" | "name">,
  locations: IAdminContext["locations"],
  menus: TMenuSummary[],
  role: IAdminContext["role"]
): ICompany => {
  return {
    id: restaurant.id,
    name: restaurant.name,
    role,
    locations: locations.map((location) => ({
      id: location.id,
      name: localizeLabel(location.name),
      menuId: location.menuId,
    })),
    menus: menus.map((menu) => ({ id: menu.id, name: localizeLabel(menu.internalName) })),
  }
}
