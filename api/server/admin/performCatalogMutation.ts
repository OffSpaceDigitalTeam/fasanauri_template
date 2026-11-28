import "server-only"

import { z } from "zod"
import { ApiError } from "@/api/admin/apiError"
import { prepareMutation } from "@/api/server/admin/prepareMutation"
import { readAdminItemPages } from "@/api/server/admin/readAdminItemPages"
import { readBackendPages } from "@/api/server/admin/readBackendPages"
import { readMenuCatalog } from "@/api/server/admin/readMenuCatalog"
import { readModifierOptions } from "@/api/server/admin/readModifierOptions"
import { setMenuItemAvailability } from "@/api/server/admin/setMenuItemAvailability"
import { uploadCatalogImage } from "@/api/server/admin/uploadCatalogImage"
import {
  availabilityMutationResponseSchema,
  locationSummarySchema,
  modifierGroupSchema,
  offspaceMenuOverviewSchema,
} from "@/schemas/admin/api/catalogSchema"
import type { IAdminContext } from "@/types/admin/api/adminContext"
import type { TCatalogMutation, TCatalogRequestResult } from "@/types/admin/api/backend"

export const performCatalogMutation = async (
  context: IAdminContext,
  command: TCatalogMutation,
  offset: number,
  image?: File
): Promise<TCatalogRequestResult> => {
  const { client, path } = context
  const { menuId, operation } = command

  if (!context.menus.some((menu) => menu.id === menuId)) {
    throw new ApiError(404, "apiNotFound")
  }

  if (
    context.role !== "owner" &&
    operation !== "availability" &&
    operation !== "menuAvailability"
  ) {
    throw new ApiError(403, "apiOwnerRequired")
  }

  if (
    operation === "availability" &&
    !context.locations.some(
      ({ id, menuId }) => id === command.locationId && menuId === command.menuId
    )
  ) {
    throw new ApiError(404, "apiNotFound")
  }

  const menuPath = `${path}/menus/${menuId}`
  const groupsPath = `${menuPath}/modifier-groups`
  const itemWrite = operation === "createItem" || operation === "updateItem"
  const categoryWrite = operation === "createCategory" || operation === "updateCategory"
  const groupWrite = operation === "createModifierGroup" || operation === "updateModifierGroup"
  const optionWrite = operation === "createModifierOption" || operation === "updateModifierOption"
  const [overview, itemPage, modifierGroups] = await Promise.all([
    groupWrite || optionWrite ? undefined : client(menuPath, offspaceMenuOverviewSchema),
    "itemId" in command
      ? readAdminItemPages(context, menuId, { itemId: command.itemId })
      : undefined,
    "groupId" in command || operation === "itemModifierGroups"
      ? readBackendPages(client, groupsPath, modifierGroupSchema)
      : [],
  ])

  if (overview && overview.id !== menuId) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  const categories = (overview?.categories ?? []).map((category) => ({
    ...category,
    items: itemPage?.items.filter((item) => item.categoryId === category.id) ?? [],
  }))

  if (operation === "menuAvailability") {
    const { itemId, available } = command

    if (!categories.some((category) => category.items.some(({ id }) => id === itemId))) {
      throw new ApiError(404, "apiNotFound")
    }

    const locationIds = await setMenuItemAvailability(context, menuId, itemId, available)

    return { menuId, itemId, available, locationIds }
  }

  const options =
    operation === "updateModifierOption" && modifierGroups.some(({ id }) => id === command.groupId)
      ? await readModifierOptions(context, menuId, command.groupId)
      : []

  const mutation = prepareMutation(
    command,
    { id: menuId, categories, modifierGroups },
    context.locations,
    options,
    Boolean(image)
  )

  const expectedId =
    operation === "updateItem"
      ? command.itemId
      : operation === "updateCategory"
        ? command.categoryId
        : undefined

  let savedId: string | undefined

  try {
    const writePath = `${path}${mutation.path}`

    if (operation === "availability") {
      const result = await client(
        writePath,
        availabilityMutationResponseSchema
          .omit({ menuId: true })
          .refine(
            ({ locationId, itemId }) =>
              locationId === command.locationId && itemId === command.itemId
          ),
        mutation.method,
        mutation.body
      )

      return { menuId, ...result }
    }

    const saved = await client(
      writePath,
      z
        .object({ id: z.uuid() })
        .or(z.object({ itemId: z.uuid(), groupIds: z.array(z.uuid()) }))
        .refine(
          (result) =>
            (!itemWrite && !categoryWrite) ||
            ("id" in result && (expectedId === undefined || result.id === expectedId))
        ),
      mutation.method,
      mutation.body
    )

    if ((itemWrite || categoryWrite) && "id" in saved) {
      savedId = saved.id
    }
  } catch (error) {
    if (!(error instanceof ApiError) || error.status >= 500) {
      throw new ApiError(503, "apiMutationUncertain")
    }

    throw error
  }

  if (operation === "updateItem" && command.applyAvailabilityToLocations) {
    // the item has already saved, so a branch failure requires a fresh catalog before retrying.
    try {
      await setMenuItemAvailability(context, menuId, command.itemId, command.data.available)
    } catch {
      throw new ApiError(503, "apiSavedReload")
    }
  }

  const collection = itemWrite ? "items" : "categories"
  const imageUploadFailure =
    image && savedId
      ? await uploadCatalogImage(client, menuPath, collection, savedId, image)
      : undefined

  try {
    if (groupWrite) {
      return {
        menuId,
        modifierGroups: await readBackendPages(client, groupsPath, modifierGroupSchema),
      }
    }

    if (optionWrite) {
      const items = await readModifierOptions(context, menuId, command.groupId)

      return { menuId, modifierGroups, options: { groupId: command.groupId, items } }
    }

    const locations = await readBackendPages(client, `${path}/locations`, locationSummarySchema)

    const catalog = await readMenuCatalog(
      { ...context, locations },
      menuId,
      readAdminItemPages(context, menuId, { through: offset })
    )

    return imageUploadFailure ? { ...catalog, imageUploadFailure } : catalog
  } catch {
    // the mutation may have committed. prevent blind creation retries.
    throw new ApiError(503, "apiSavedReload")
  }
}
