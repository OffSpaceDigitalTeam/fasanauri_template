import { ApiError } from "@/api/admin/apiError"
import { itemWriteSchema } from "@/schemas/admin/api/catalogSchema"
import { MAX_PRODUCT_MODIFICATIONS } from "@/constants/admin/catalogPagination"
import type {
  TBackendMenu,
  TBackendLocation,
  TCatalogMutation,
  TModifierOption,
} from "@/types/admin/api/backend"

interface IPreparedMutation {
  path: string
  method: "POST" | "PUT"
  body: unknown
}

export const prepareMutation = (
  command: Exclude<TCatalogMutation, { operation: "menuAvailability" }>,
  menu: Pick<TBackendMenu, "id" | "categories" | "modifierGroups">,
  locations: Pick<TBackendLocation, "id" | "menuId">[],
  options: TModifierOption[] = [],
  replacingImage = false
): IPreparedMutation => {
  if (menu.id !== command.menuId) {
    throw new ApiError(404, "apiNotFound")
  }

  const base = `/menus/${menu.id}`
  const items = menu.categories.flatMap((category) => category.items)
  const item = "itemId" in command ? items.find((entry) => entry.id === command.itemId) : undefined

  if ("itemId" in command && command.itemId && !item) {
    throw new ApiError(404, "apiNotFound")
  }

  if ("groupId" in command && !menu.modifierGroups.some((group) => group.id === command.groupId)) {
    throw new ApiError(404, "apiNotFound")
  }

  switch (command.operation) {
    case "createItem":
    case "updateItem": {
      if (!menu.categories.some((category) => category.id === command.data.categoryId)) {
        throw new ApiError(404, "apiNotFound")
      }

      // keep the current image attached until the upload succeeds.
      const data = {
        ...command.data,
        imageKey:
          replacingImage || (command.operation === "updateItem" && command.keepImage)
            ? (item?.imageKey ?? null)
            : command.data.imageKey,
        available:
          command.operation === "updateItem" && command.applyAvailabilityToLocations === false
            ? (item?.available ?? command.data.available)
            : command.data.available,
      }

      if (data.imageKey !== null && data.imageKey !== item?.imageKey) {
        throw new ApiError(400, "imageUnavailable")
      }

      return {
        path: `${base}/items${item ? `/${item.id}` : ""}`,
        method: item ? "PUT" : "POST",
        body: data,
      }
    }

    case "visibility": {
      const body = itemWriteSchema.safeParse({
        categoryId: item!.categoryId,
        priceMinor: item!.priceMinor,
        imageKey: item!.imageKey,
        sortOrder: item!.sortOrder,
        available: item!.available,
        visible: command.visible,
        translations: item!.translations,
      })

      if (!body.success) {
        throw new ApiError(400, "completeTranslations")
      }

      return { path: `${base}/items/${item!.id}`, method: "PUT", body: body.data }
    }

    case "availability": {
      const location = locations.find((entry) => entry.id === command.locationId)

      if (!location || location.menuId !== menu.id) {
        throw new ApiError(404, "apiNotFound")
      }

      return {
        path: `/locations/${location.id}/items/${item!.id}/availability`,
        method: "PUT",
        body: { available: command.available },
      }
    }

    case "itemModifierGroups":
      if (command.groupIds.some((id) => !menu.modifierGroups.some((group) => group.id === id))) {
        throw new ApiError(404, "apiNotFound")
      }

      return {
        path: `${base}/items/${item!.id}/modifier-groups`,
        method: "PUT",
        body: { groupIds: command.groupIds },
      }
    case "detachItemModification": {
      if (!item?.groupIds.includes(command.groupId)) {
        throw new ApiError(404, "apiNotFound")
      }

      return {
        path: `${base}/items/${item.id}/modifier-groups`,
        method: "PUT",
        body: { groupIds: item.groupIds.filter((id) => id !== command.groupId) },
      }
    }

    case "createCategory":
      return { path: `${base}/categories`, method: "POST", body: command.data }
    case "createModifierGroup": {
      if (item && item.groupIds.length >= MAX_PRODUCT_MODIFICATIONS) {
        throw new ApiError(409, "apiTooManyModifications")
      }

      if (item && command.data.minSelections !== 0) {
        throw new ApiError(400, "apiValidation")
      }

      return { path: `${base}/modifier-groups`, method: "POST", body: command.data }
    }

    case "updateModifierGroup":
      return {
        path: `${base}/modifier-groups/${command.groupId}`,
        method: "PUT",
        body: command.data,
      }
    case "createModifierOption":
      return {
        path: `${base}/modifier-groups/${command.groupId}/options`,
        method: "POST",
        body: command.data,
      }
    case "updateModifierOption":
      if (
        !options.some(
          (option) => option.id === command.optionId && option.groupId === command.groupId
        )
      ) {
        throw new ApiError(404, "apiNotFound")
      }

      return {
        path: `${base}/modifier-groups/${command.groupId}/options/${command.optionId}`,
        method: "PUT",
        body: command.data,
      }
    case "updateCategory":
      if (!menu.categories.some((category) => category.id === command.categoryId)) {
        throw new ApiError(404, "apiNotFound")
      }

      return { path: `${base}/categories/${command.categoryId}`, method: "PUT", body: command.data }
  }
}
