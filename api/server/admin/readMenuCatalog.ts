import { ApiError } from "@/api/admin/apiError"
import { readBackendPages } from "@/api/server/admin/readBackendPages"
import {
  availabilityOverrideSchema,
  modifierGroupSchema,
  offspaceMenuOverviewSchema,
} from "@/schemas/admin/api/catalogSchema"
import type { TAdminItemPage, TCatalogResponse } from "@/types/admin/api/backend"
import type { IAdminContext } from "@/types/admin/api/adminContext"

const readAvailability = async (
  context: IAdminContext,
  menuId: string
): Promise<TCatalogResponse["locations"]> => {
  const locations: TCatalogResponse["locations"] = []

  for (const location of context.locations) {
    const itemAvailabilityOverrides =
      location.menuId === menuId
        ? await readBackendPages(
            context.client,
            `${context.path}/locations/${location.id}/availability`,
            availabilityOverrideSchema
          )
        : []

    locations.push({ ...location, itemAvailabilityOverrides })
  }

  return locations
}

export const readMenuCatalog = async (
  context: IAdminContext,
  menuId: string,
  readItems: Promise<TAdminItemPage>
): Promise<TCatalogResponse> => {
  const { client, path } = context
  const menuPath = `${path}/menus/${menuId}`
  const [overview, { items, pagination }, groups, locations] = await Promise.all([
    client(menuPath, offspaceMenuOverviewSchema),
    readItems,
    readBackendPages(client, `${menuPath}/modifier-groups`, modifierGroupSchema),
    readAvailability(context, menuId),
  ])

  const categories = overview.categories.map((category) => ({
    ...category,
    items: items.filter((item) => item.categoryId === category.id),
  }))

  if (
    overview.id !== menuId ||
    categories.reduce((total, category) => total + category.items.length, 0) !== items.length
  ) {
    throw new ApiError(503, "apiInvalidResponse")
  }

  return {
    menu: { ...overview, categories, modifierGroups: groups },
    menus: context.menus,
    locations,
    pagination,
  }
}
