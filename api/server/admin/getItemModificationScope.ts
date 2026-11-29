import "server-only"

import { z } from "zod"
import { ApiError } from "@/api/admin/apiError"
import { readBackendPages } from "@/api/server/admin/readBackendPages"
import type { IAdminContext } from "@/types/admin/api/adminContext"

const itemAttachments = z.object({ id: z.uuid(), groupIds: z.array(z.uuid()) })

export const getItemModificationScope = async (
  context: IAdminContext,
  menuId: string,
  itemId: string,
  groupId: string
): Promise<{ shared: boolean }> => {
  const items = await readBackendPages(
    context.client,
    `${context.path}/menus/${menuId}/items`,
    itemAttachments
  )

  const attachments = items.filter(({ groupIds }) => groupIds.includes(groupId))

  if (!attachments.some(({ id }) => id === itemId)) {
    throw new ApiError(404, "apiNotFound")
  }

  return { shared: attachments.some(({ id }) => id !== itemId) }
}
