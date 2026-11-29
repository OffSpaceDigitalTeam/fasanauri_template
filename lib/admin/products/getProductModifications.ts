import type { IAdminModifierGroup } from "@/types/admin/api/catalog"

export const getProductModifications = (
  groupIds: readonly string[],
  groups: readonly IAdminModifierGroup[]
): IAdminModifierGroup[] => {
  const byId = new Map(groups.map((group) => [group.id, group]))

  return groupIds.flatMap((id) => {
    const group = byId.get(id)

    return group ? [group] : []
  })
}
