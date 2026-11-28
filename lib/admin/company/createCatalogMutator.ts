import type { StoreApi } from "zustand/vanilla"

import { ApiError } from "@/api/admin/apiError"
import { createCatalogWriteQueue } from "@/lib/admin/company/createCatalogWriteQueue"
import { reconcileCatalogMutation } from "@/lib/admin/company/reconcileCatalogMutation"
import type { TCatalogMutation } from "@/types/admin/api/backend"
import type { TCatalogRequest } from "@/types/admin/api/client"
import type { ICompanyContext } from "@/types/admin/companyContext"

interface IOptions {
  get: StoreApi<ICompanyContext>["getState"]
  set: StoreApi<ICompanyContext>["setState"]
  request: TCatalogRequest
  canWrite: (menuId: string) => boolean
  start: (menuId: string) => { isCurrent: () => boolean; updateScope: () => boolean }
  setFailure: (menuId: string, error: unknown) => void
}

const canReplace = (pending: TCatalogMutation | null, command: TCatalogMutation): boolean => {
  return (
    (command.operation === "menuAvailability" || command.operation === "updateItem") &&
    pending?.operation === command.operation &&
    pending.menuId === command.menuId &&
    pending.itemId === command.itemId
  )
}

export const createCatalogMutator = ({
  get,
  set,
  request,
  canWrite,
  start,
  setFailure,
}: IOptions): ICompanyContext["mutate"] => {
  const writeInOrder = createCatalogWriteQueue()

  return async (command, image) => {
    const { menuId } = command
    const { pending, pendingMutation, loading, pagination } = get()

    if (
      !canWrite(menuId) ||
      (pending && !canReplace(pendingMutation, command)) ||
      loading[menuId]
    ) {
      return null
    }

    const { isCurrent, updateScope } = start(menuId)
    set((state) => ({
      pending: true,
      pendingMutation: command,
      errors: { ...state.errors, [menuId]: undefined },
    }))

    return writeInOrder(async (isLatest) => {
      try {
        if (!isCurrent() || !canWrite(menuId)) {
          return null
        }

        const result = await request(menuId, command, pagination[menuId]?.offset, image)

        if (!isCurrent()) {
          return null
        }

        const reconcileScope = "menu" in result && updateScope()
        set((state) => ({
          ...reconcileCatalogMutation(state, menuId, result, reconcileScope),
          ...(isLatest() ? { pendingMutation: null } : {}),
        }))

        return result
      } catch (error) {
        const needsRecovery =
          !(error instanceof ApiError) || error.status >= 500 || [401, 403].includes(error.status)

        if (isCurrent() && (isLatest() || needsRecovery)) {
          setFailure(menuId, error)
        }

        return null
      } finally {
        if (isLatest()) {
          set({ pending: false, pendingMutation: null })
        }
      }
    })
  }
}
