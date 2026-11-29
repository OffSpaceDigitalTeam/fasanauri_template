import { validateModifierSelection } from "@/lib/cart/validateModifierSelection"
import type { IModifierGroup } from "@/types/api/catalog"

export const getInitialModifierSelection = (
  groups: IModifierGroup[],
  optionIds: string[],
  startNewSelection = false
): string[] => {
  if (!startNewSelection && validateModifierSelection(groups, optionIds)) {
    return [...optionIds]
  }

  return groups.flatMap((group) =>
    group.options.slice(0, group.minSelections).map((option) => option.id)
  )
}
