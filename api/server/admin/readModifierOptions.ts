import "server-only"

import { ApiError } from "@/api/admin/apiError"
import { readBackendPages } from "@/api/server/admin/readBackendPages"
import { modifierOptionSchema } from "@/schemas/admin/api/catalogSchema"
import type { IAdminContext } from "@/types/admin/api/adminContext"
import type { TModifierOption } from "@/types/admin/api/backend"

export const readModifierOptions = (
  context: IAdminContext,
  menuId: string,
  groupId: string
): Promise<TModifierOption[]> => {
  if (!context.menus.some((menu) => menu.id === menuId)) {
    throw new ApiError(404, "apiNotFound")
  }

  return readBackendPages(
    context.client,
    `${context.path}/menus/${menuId}/modifier-groups/${groupId}/options`,
    modifierOptionSchema.refine((option) => option.groupId === groupId)
  )
}
