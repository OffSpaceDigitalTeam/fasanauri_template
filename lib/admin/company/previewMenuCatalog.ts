import { PENDING_CREATION_ID } from "@/constants/admin/catalogPagination"
import { appendMenuItems } from "@/lib/admin/company/appendMenuItems"
import { previewCatalogItem } from "@/lib/admin/company/previewCatalogItem"
import type { TBackendMenu, TCatalogMutation } from "@/types/admin/api/backend"

export const previewMenuCatalog = (
  menu: TBackendMenu,
  command: TCatalogMutation | null
): TBackendMenu => {
  if (!command || menu.id !== command.menuId) {
    return menu
  }

  switch (command.operation) {
    case "createCategory":
      return {
        ...menu,
        categories: [...menu.categories, { ...command.data, id: PENDING_CREATION_ID, items: [] }],
      }
    case "updateCategory": {
      const { removeImage, ...data } = command.data

      return {
        ...menu,
        categories: menu.categories.map((category) =>
          category.id === command.categoryId
            ? { ...category, ...data, ...(removeImage && { imageKey: null, imageURL: null }) }
            : category
        ),
      }
    }

    case "createItem":
      return appendMenuItems(menu, [{ ...command.data, id: PENDING_CREATION_ID, groupIds: [] }])
    case "updateItem":
    case "visibility":
    case "itemModifierGroups":
    case "detachItemModification": {
      const item = menu.categories
        .flatMap((category) => category.items)
        .find(({ id }) => id === command.itemId)

      return item ? appendMenuItems(menu, [previewCatalogItem(item, command)]) : menu
    }

    case "createModifierGroup":
      return {
        ...menu,
        modifierGroups: [...menu.modifierGroups, { ...command.data, id: PENDING_CREATION_ID }],
      }
    case "updateModifierGroup":
      return {
        ...menu,
        modifierGroups: menu.modifierGroups.map((group) =>
          group.id === command.groupId ? { ...group, ...command.data } : group
        ),
      }
    default:
      return menu
  }
}
