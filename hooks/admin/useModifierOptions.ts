"use client"

import { useEffect, useState } from "react"

import { requestModifierOptions } from "@/api/client/admin/requestCatalog"
import { ApiError } from "@/api/admin/apiError"
import { useCompany } from "@/hooks/admin/useCompany"
import type { TModifierOption } from "@/types/admin/api/backend"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"

interface IState {
  key: string
  group: IAdminModifierGroup
  revision: number
  options?: TModifierOption[]
  shared?: boolean
  error?: string
}

interface IReturn {
  result: IState | null
  refreshing: boolean
  replaceOptions: (group: IAdminModifierGroup, options: TModifierOption[]) => void
}

export const useModifierOptions = (
  menuId: string,
  itemId: string,
  group: IAdminModifierGroup | undefined,
  revision: number
): IReturn => {
  const [result, setResult] = useState<IState | null>(null)
  const { loadMenu } = useCompany()
  const key = `${menuId}:${itemId}:${group?.id ?? ""}`
  const current = result?.key === key ? result : null
  // a catalog reload replaces the verified group and requires a new option read.
  const refreshing = Boolean(group && (current?.group !== group || current?.revision !== revision))

  useEffect(() => {
    if (!group || !refreshing) {
      return
    }

    const snapshot = { key, group, revision }
    const controller = new AbortController()
    const load = async (): Promise<void> => {
      try {
        const details = await requestModifierOptions(menuId, itemId, group.id, controller.signal)

        if (!controller.signal.aborted) {
          setResult({ ...snapshot, ...details })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult((previous) => ({
            ...snapshot,
            options: previous?.key === key ? previous.options : undefined,
            error: error instanceof ApiError ? error.code : "apiUnavailable",
          }))

          if (error instanceof ApiError && [401, 403].includes(error.status)) {
            void loadMenu(menuId)
          }
        }
      }
    }

    void load()

    return () => controller.abort()
  }, [group, itemId, key, loadMenu, menuId, refreshing, revision])

  return {
    result: current,
    refreshing,
    replaceOptions: (updatedGroup, options) =>
      setResult({ key, group: updatedGroup, revision, options, shared: current?.shared }),
  }
}
