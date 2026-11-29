import "server-only"

import { ApiError } from "@/api/admin/apiError"
import { getItemModificationScope } from "@/api/server/admin/getItemModificationScope"
import { readAdminItemPages } from "@/api/server/admin/readAdminItemPages"
import { readBackendPages } from "@/api/server/admin/readBackendPages"
import { supportsCategoryImages } from "@/lib/admin/products/supportsCategoryImages"
import { modifierGroupSchema, offspaceMenuOverviewSchema } from "@/schemas/admin/api/catalogSchema"
import type { IAdminContext } from "@/types/admin/api/adminContext"
import type { TBackendMenu, TCatalogMutation } from "@/types/admin/api/backend"

export const readCatalogMutationScope = async (
  context: IAdminContext,
  command: TCatalogMutation,
  image: boolean
): Promise<Pick<TBackendMenu, "id" | "categories" | "modifierGroups">> => {
  const { client, path } = context
  const { menuId, operation } = command
  const menuPath = `${path}/menus/${menuId}`
  const itemId = "itemId" in command ? command.itemId : undefined
  const modifierWrite =
    operation === "createModifierGroup" ||
    operation === "updateModifierGroup" ||
    operation === "createModifierOption" ||
    operation === "updateModifierOption"

  const [overview, itemPage, modifierGroups, modificationScope] = await Promise.all([
    !modifierWrite || itemId ? client(menuPath, offspaceMenuOverviewSchema) : undefined,
    itemId ? readAdminItemPages(context, menuId, { itemId }) : undefined,
    "groupId" in command || operation === "itemModifierGroups"
      ? readBackendPages(client, `${menuPath}/modifier-groups`, modifierGroupSchema)
      : [],
    modifierWrite && itemId && "groupId" in command
      ? getItemModificationScope(context, menuId, itemId, command.groupId)
      : undefined,
  ])

  if (overview && overview.id !== menuId) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  if (modificationScope?.shared) {
    throw new ApiError(409, "apiSharedModification")
  }

  if (
    ((operation === "createCategory" && image) ||
      (operation === "updateCategory" && (image || command.data.removeImage))) &&
    !supportsCategoryImages(overview?.categories ?? [])
  ) {
    throw new ApiError(422, "categoryImageUnsupported")
  }

  const categories = (overview?.categories ?? []).map((category) => ({
    ...category,
    items: itemPage?.items.filter((item) => item.categoryId === category.id) ?? [],
  }))

  return { id: menuId, categories, modifierGroups }
}
