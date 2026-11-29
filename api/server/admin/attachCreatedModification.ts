import "server-only"

import { z } from "zod"
import { ApiError } from "@/api/admin/apiError"
import { readAdminItemPages } from "@/api/server/admin/readAdminItemPages"
import { MAX_PRODUCT_MODIFICATIONS } from "@/constants/admin/catalogPagination"
import type { IAdminContext } from "@/types/admin/api/adminContext"

export const attachCreatedModification = async (
  context: IAdminContext,
  menuId: string,
  itemId: string,
  groupId: string
): Promise<void> => {
  const menuPath = `${context.path}/menus/${menuId}`
  const { client } = context

  try {
    const { items } = await readAdminItemPages(context, menuId, { itemId })
    const item = items.find(({ id }) => id === itemId)

    if (!item) {
      throw new ApiError(404, "apiNotFound")
    }

    if (item.groupIds.length >= MAX_PRODUCT_MODIFICATIONS) {
      throw new ApiError(409, "apiTooManyModifications")
    }

    const groupIds = [...item.groupIds, groupId]

    await client(
      `${menuPath}/items/${itemId}/modifier-groups`,
      z
        .object({ itemId: z.uuid(), groupIds: z.array(z.uuid()) })
        .refine(
          (result) =>
            result.itemId === itemId &&
            result.groupIds.length === groupIds.length &&
            result.groupIds.every((id, index) => id === groupIds[index])
        ),
      "PUT",
      { groupIds }
    )
  } catch (error) {
    // an uncertain attach may still commit. only clean up after a definite rejection.
    if (error instanceof ApiError && error.status < 500) {
      try {
        await client(
          `${menuPath}/modifier-groups/${groupId}`,
          z.object({ id: z.literal(groupId) }),
          "DELETE"
        )
      } catch {
        throw new ApiError(503, "apiMutationUncertain")
      }

      throw error
    }

    throw new ApiError(503, "apiMutationUncertain")
  }
}
