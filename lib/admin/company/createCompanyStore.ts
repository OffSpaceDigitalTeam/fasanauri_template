import { createStore } from "zustand/vanilla"
import { requestCatalog, requestCatalogPage } from "@/api/client/admin/requestCatalog"
import { appendMenuItems } from "@/lib/admin/company/appendMenuItems"
import { createCatalogMutator } from "@/lib/admin/company/createCatalogMutator"
import { reconcileCatalogSnapshot } from "@/lib/admin/company/reconcileCatalogSnapshot"
import { ApiError } from "@/api/admin/apiError"
import type { StoreApi } from "zustand/vanilla"
import type { ICompany } from "@/types/admin/company"
import type { ICompanyContext } from "@/types/admin/companyContext"
import type { IApiFailure } from "@/types/admin/api/backend"
import type { TCatalogRequest } from "@/types/admin/api/client"

// reads and writes share revision tracking so late responses cannot replace fresher catalog state.
export const createCompanyStore = (
  company: ICompany,
  request: TCatalogRequest = requestCatalog,
  requestPage = requestCatalogPage
): StoreApi<ICompanyContext> => {
  const versions: Record<string, number> = {}
  const appends = new Map<string, AbortController>()
  const uncertainMenus = new Set<string>()
  let identityVersion = 0
  let scopeRequest = 0
  let lastScopeResponse = 0

  return createStore<ICompanyContext>()((set, get) => {
    const ownsMenu = (menuId: string): boolean =>
      get().company.menus.some((menu) => menu.id === menuId)

    const acceptScope = (requestVersion: number): boolean => {
      if (requestVersion < lastScopeResponse) {
        return false
      }

      lastScopeResponse = requestVersion

      return true
    }

    const setFailure = (menuId: string, error: unknown, source: IApiFailure["source"]): void => {
      const safe = error instanceof ApiError ? error : new ApiError(503, "apiUnavailable")

      if (["apiSavedReload", "apiMutationUncertain"].includes(safe.code)) {
        uncertainMenus.add(menuId)
      }

      const denied = [401, 403].includes(safe.status) && safe.code !== "apiOwnerRequired"

      if (denied) {
        identityVersion++
      }

      set((state) => ({
        errors: {
          ...state.errors,
          [menuId]: {
            code: !denied && uncertainMenus.has(menuId) ? "apiMutationUncertain" : safe.code,
            issues: safe.issues,
            source: denied ? "read" : uncertainMenus.has(menuId) ? "mutation" : source,
            operation: source === "mutation" ? state.pendingMutation?.operation : undefined,
          },
        },
        ...(denied ? { catalogs: {}, pagination: {}, locationsByMenu: {} } : {}),
      }))
    }

    const mutate = createCatalogMutator({
      get,
      set,
      request,
      canWrite: (menuId) => ownsMenu(menuId) && !uncertainMenus.has(menuId),
      start: (menuId) => {
        versions[menuId] = (versions[menuId] ?? 0) + 1
        const identity = identityVersion
        const scopeVersion = ++scopeRequest

        return {
          isCurrent: () => identity === identityVersion,
          updateScope: () => acceptScope(scopeVersion),
        }
      },
      setFailure: (menuId, error) => setFailure(menuId, error, "mutation"),
    })

    return {
      company,
      catalogs: {},
      pagination: {},
      locationsByMenu: {},
      loading: {},
      appending: {},
      errors: {},
      pending: false,
      pendingMutation: null,
      getError: (menuId) => get().errors[menuId],
      cancelAppend: (menuId): void => {
        const controller = appends.get(menuId)

        if (!controller) {
          return
        }

        versions[menuId]++
        appends.delete(menuId)
        controller.abort()
        set((state) => ({
          loading: { ...state.loading, [menuId]: false },
          appending: { ...state.appending, [menuId]: false },
        }))
      },
      loadMenu: async (menuId, append = false): Promise<void> => {
        const { loading, pending, catalogs, pagination } = get()
        const previous = pagination[menuId]

        if (
          !ownsMenu(menuId) ||
          loading[menuId] ||
          pending ||
          (append && (!previous?.hasMore || uncertainMenus.has(menuId)))
        ) {
          return
        }

        const version = (versions[menuId] ?? 0) + 1
        const identity = identityVersion
        versions[menuId] = version
        set((state) => ({
          loading: { ...state.loading, [menuId]: true },
          appending: { ...state.appending, [menuId]: append },
        }))

        try {
          if (append && previous) {
            const controller = new AbortController()
            appends.set(menuId, controller)
            const page = await requestPage(
              menuId,
              previous.offset + previous.limit,
              controller.signal
            )

            if (versions[menuId] === version && identity === identityVersion) {
              const menu = appendMenuItems(catalogs[menuId], page.items)
              set((state) => ({
                catalogs: { ...state.catalogs, [menuId]: menu },
                pagination: { ...state.pagination, [menuId]: page.pagination },
                errors:
                  state.errors[menuId]?.source === "append"
                    ? { ...state.errors, [menuId]: undefined }
                    : state.errors,
              }))
            }

            return
          }

          const scopeVersion = ++scopeRequest
          const result = await request(menuId)

          if (!("menu" in result)) {
            throw new ApiError(502, "apiInvalidResponse")
          }

          if (versions[menuId] === version && identity === identityVersion) {
            uncertainMenus.delete(menuId)
            const updateScope = acceptScope(scopeVersion)
            set((state) => ({
              ...reconcileCatalogSnapshot(state, menuId, result, updateScope),
              errors: { ...state.errors, [menuId]: undefined },
            }))
          }
        } catch (error) {
          if (versions[menuId] === version && identity === identityVersion) {
            setFailure(menuId, error, append ? "append" : "read")
          }
        } finally {
          if (versions[menuId] === version) {
            appends.delete(menuId)
            set((state) => ({
              loading: { ...state.loading, [menuId]: false },
              appending: { ...state.appending, [menuId]: false },
            }))
          }
        }
      },
      mutate,
    }
  })
}
