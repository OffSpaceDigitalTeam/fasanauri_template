"use client"

import { Toast } from "@base-ui/react/toast"
import type { ToastManagerUpdateOptions } from "@base-ui/react/toast"
import { useTranslations } from "next-intl"
import { useRef } from "react"

import { CATALOG_MUTATION_TOAST } from "@/constants/admin/catalogFeedback"
import { useCompany } from "@/hooks/admin/useCompany"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import type { TCatalogMutation, TCatalogRequestResult } from "@/types/admin/api/backend"

type TDialogMutation = Extract<TCatalogMutation, { operation: keyof typeof CATALOG_MUTATION_TOAST }>
type TWrite = (
  command: TDialogMutation,
  reopen: () => void,
  options?: { name: string; image?: File }
) => Promise<TCatalogRequestResult | null>

const getToastId = (
  menuId: string,
  operation: TDialogMutation["operation"],
  target: string
): string => `${menuId}:${operation}:${target}`

export const useCatalogDialogMutation = (): TWrite => {
  const t = useTranslations("Admin")
  const { getError, mutate } = useCompany()
  const toast = Toast.useToastManager()
  const attempts = useRef(new Map<string, symbol>())

  return async (command, reopen, options) => {
    const target =
      "itemId" in command ? command.itemId : "categoryId" in command ? command.categoryId : "new"

    const id = getToastId(command.menuId, command.operation, target)
    const attempt = Symbol(id)
    attempts.current.set(id, attempt)

    const { name, image } = options ?? {}
    const showSaveStatus =
      name !== undefined &&
      (command.operation === "updateItem" || command.operation === "updateCategory" || !!image)

    if (showSaveStatus) {
      toast.add({
        id,
        type: "loading",
        title: t("savingCatalogRecordToast", { name }),
        description: undefined,
        actionProps: undefined,
        priority: "low",
        timeout: 0,
      })
    }

    const previousError = getError(command.menuId)
    const result = await mutate(command, image).catch(() => null)

    if (attempts.current.get(id) !== attempt) {
      return null
    }

    attempts.current.delete(id)
    const currentError = getError(command.menuId)
    const error = currentError === previousError ? undefined : currentError

    if (result && "menu" in result && result.imageUploadFailure) {
      const failure = result.imageUploadFailure
      const retryId =
        "itemId" in failure
          ? getToastId(command.menuId, "updateItem", failure.itemId)
          : getToastId(command.menuId, "updateCategory", failure.categoryId)

      const notice: ToastManagerUpdateOptions<object> = {
        type: "image",
        title: t("imageUploadFailed"),
        description: t("imageUploadRetry", { name: name ?? "" }),
        priority: "high",
        timeout: 0,
      }

      if (showSaveStatus && retryId === id) {
        toast.update(id, notice)
      } else {
        if (retryId !== id) {
          toast.close(id)
        }

        // a retry uses the saved record's toast.
        toast.add({ ...notice, id: retryId })
      }
    } else if (result) {
      if (showSaveStatus) {
        toast.update(id, {
          type: "success",
          title: t("savedCatalogRecordToast", { name }),
          timeout: undefined,
        })
      } else {
        toast.close(id)
      }
    } else if (showSaveStatus || error?.source === "mutation") {
      const notice: ToastManagerUpdateOptions<object> = {
        type: "error",
        title: t(CATALOG_MUTATION_TOAST[command.operation], { name: name ?? "" }),
        description: t(getAdminMessageKey(error?.code ?? "apiUnavailable")),
        priority: "high",
        timeout: 0,
        actionProps: {
          onClick: () => {
            reopen()
            toast.close(id)
          },
        },
      }

      if (showSaveStatus) {
        toast.update(id, notice)
      } else {
        toast.add({ ...notice, id })
      }
    }

    return result
  }
}
