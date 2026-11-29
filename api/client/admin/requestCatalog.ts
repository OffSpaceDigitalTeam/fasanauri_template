import { z } from "zod"
import {
  adminItemPageSchema,
  availabilityMutationResponseSchema,
  catalogResponseSchema,
  itemModificationDetailsSchema,
  menuAvailabilityMutationResponseSchema,
  modifierMutationResponseSchema,
} from "@/schemas/admin/api/catalogSchema"
import { ApiError } from "@/api/admin/apiError"
import type {
  TAdminItemPage,
  TCatalogMutation,
  TCatalogRequestResult,
  TItemModificationDetails,
} from "@/types/admin/api/backend"
import type { TLocale } from "@/types/locale"

const failureSchema = z.object({
  code: z.string(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })),
})

const readResponse = async (
  params: URLSearchParams,
  command?: TCatalogMutation,
  signal?: AbortSignal,
  image?: File
): Promise<unknown> => {
  let response: Response
  let body: BodyInit | undefined

  if (command && image) {
    const form = new FormData()
    form.set("command", JSON.stringify(command))
    form.set("file", image)
    body = form
  } else if (command) {
    body = JSON.stringify(command)
  }

  try {
    const timeout = AbortSignal.timeout(60000)
    response = await fetch(`/api/admin?${params}`, {
      method: command ? "POST" : "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: image ? undefined : { "Content-Type": "application/json" },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body,
    })
  } catch {
    throw new ApiError(503, command ? "apiMutationUncertain" : "apiUnavailable")
  }

  const value: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const parsed = failureSchema.safeParse(value)
    throw new ApiError(
      response.status,
      parsed.success ? parsed.data.code : "apiUnavailable",
      parsed.success ? parsed.data.issues : []
    )
  }

  return value
}

const getResponseSchema = (command?: TCatalogMutation): z.ZodType<TCatalogRequestResult> => {
  switch (command?.operation) {
    case "availability":
      return availabilityMutationResponseSchema.refine(
        ({ locationId, itemId }) => locationId === command.locationId && itemId === command.itemId
      )
    case "menuAvailability":
      return menuAvailabilityMutationResponseSchema.refine(
        ({ itemId, available }) => itemId === command.itemId && available === command.available
      )
    case "createModifierGroup":
      return command.itemId
        ? catalogResponseSchema.refine(
            ({ createdModificationId, menu }) =>
              Boolean(createdModificationId) &&
              menu.modifierGroups.some(({ id }) => id === createdModificationId)
          )
        : modifierMutationResponseSchema
    case "updateModifierGroup":
      return modifierMutationResponseSchema
    case "createModifierOption":
    case "updateModifierOption":
      return modifierMutationResponseSchema.refine(
        ({ options }) =>
          options?.groupId === command.groupId &&
          options.items.every((option) => option.groupId === command.groupId)
      )
    default:
      return catalogResponseSchema
  }
}

export const requestCatalog = async (
  menuId: string,
  command?: TCatalogMutation,
  offset = 0,
  image?: File
): Promise<TCatalogRequestResult> => {
  const value = await readResponse(
    new URLSearchParams({ menuId, offset: String(offset) }),
    command,
    undefined,
    image
  )

  const parsed = getResponseSchema(command).safeParse(value)

  if (
    !parsed.success ||
    ("menu" in parsed.data ? parsed.data.menu.id : parsed.data.menuId) !== menuId
  ) {
    throw command
      ? new ApiError(503, "apiMutationUncertain")
      : new ApiError(502, "apiInvalidResponse")
  }

  return parsed.data
}

export const requestCatalogPage = async (
  menuId: string,
  offset: number,
  signal?: AbortSignal
): Promise<TAdminItemPage> => {
  const value = await readResponse(
    new URLSearchParams({ menuId, offset: String(offset) }),
    undefined,
    signal
  )

  const parsed = adminItemPageSchema.safeParse(value)

  if (!parsed.success || parsed.data.pagination.offset !== offset) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  return parsed.data
}

export const requestCatalogSearch = async (
  menuId: string,
  query: string,
  locale: TLocale,
  categoryId: string,
  offset: number,
  signal: AbortSignal
): Promise<TAdminItemPage> => {
  const params = new URLSearchParams({ menuId, search: query, locale, offset: String(offset) })

  if (categoryId !== "all") {
    params.set("categoryId", categoryId)
  }

  const value = await readResponse(params, undefined, signal)
  const parsed = adminItemPageSchema.safeParse(value)

  if (
    !parsed.success ||
    parsed.data.pagination.offset !== offset ||
    (categoryId !== "all" && parsed.data.items.some((item) => item.categoryId !== categoryId))
  ) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  return parsed.data
}

export const requestModifierOptions = async (
  menuId: string,
  itemId: string,
  groupId: string,
  signal: AbortSignal
): Promise<TItemModificationDetails> => {
  const value = await readResponse(
    new URLSearchParams({ menuId, itemId, groupId }),
    undefined,
    signal
  )

  const parsed = itemModificationDetailsSchema
    .refine(({ options }) => options.every((option) => option.groupId === groupId))
    .safeParse(value)

  if (!parsed.success) {
    throw new ApiError(502, "apiInvalidResponse")
  }

  return parsed.data
}
