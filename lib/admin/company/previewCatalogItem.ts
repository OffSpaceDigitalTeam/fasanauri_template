import type { IAdminMenuItem } from "@/types/admin/api/catalog"
import type { TCatalogMutation } from "@/types/admin/api/backend"

export const previewCatalogItem = (
  item: IAdminMenuItem,
  command: TCatalogMutation | null
): IAdminMenuItem => {
  if (!command || !("itemId" in command) || command.itemId !== item.id) {
    return item
  }

  switch (command.operation) {
    case "updateItem":
      return {
        ...item,
        ...command.data,
        available:
          command.applyAvailabilityToLocations === false ? item.available : command.data.available,
        imageURL: command.keepImage || command.data.imageKey ? item.imageURL : null,
      }
    case "visibility":
      return { ...item, visible: command.visible }
    case "itemModifierGroups":
      return { ...item, groupIds: command.groupIds }
    case "detachItemModification":
      return { ...item, groupIds: item.groupIds.filter((id) => id !== command.groupId) }
    default:
      return item
  }
}
