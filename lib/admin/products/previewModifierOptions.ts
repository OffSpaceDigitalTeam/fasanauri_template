import { PENDING_CREATION_ID } from "@/constants/admin/catalogPagination"
import type { TCatalogMutation, TModifierOption } from "@/types/admin/api/backend"

export const previewModifierOptions = (
  options: TModifierOption[],
  groupId: string,
  command: TCatalogMutation | null
): TModifierOption[] => {
  if (!command || !("groupId" in command) || command.groupId !== groupId) {
    return options
  }

  if (command.operation === "createModifierOption") {
    return [...options, { ...command.data, id: PENDING_CREATION_ID, groupId }].sort(
      (first, second) => first.sortOrder - second.sortOrder
    )
  }

  if (command.operation === "updateModifierOption") {
    return options
      .map((option) => (option.id === command.optionId ? { ...option, ...command.data } : option))
      .sort((first, second) => first.sortOrder - second.sortOrder)
  }

  return options
}
