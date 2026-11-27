import { MAX_CART_OPTIONS_PER_LINE } from "@/constants/menu/menu"
import type { IModifierGroup } from "@/types/api/catalog"

export const validateModifierSelection = (
  groups: IModifierGroup[],
  optionIds: string[]
): boolean => {
  const options = groups.flatMap((group) => group.options)

  if (
    optionIds.length > MAX_CART_OPTIONS_PER_LINE ||
    new Set(optionIds).size !== optionIds.length ||
    optionIds.some((id) => !options.some((option) => option.id === id))
  ) {
    return false
  }

  return groups.every((group) => {
    const count = group.options.filter((option) => optionIds.includes(option.id)).length

    return count >= group.minSelections && count <= group.maxSelections
  })
}
