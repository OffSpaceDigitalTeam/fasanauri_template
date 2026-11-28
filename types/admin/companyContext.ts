import type { ICompany } from "@/types/admin/company"
import type {
  TBackendMenu,
  TAdminItemPage,
  TBackendLocation,
  TCatalogMutation,
  TCatalogRequestResult,
  IApiFailure,
} from "@/types/admin/api/backend"

export interface ICompanyContext {
  company: ICompany
  catalogs: Record<string, TBackendMenu>
  pagination: Record<string, TAdminItemPage["pagination"] | undefined>
  locationsByMenu: Record<string, TBackendLocation[]>
  loading: Record<string, boolean>
  appending: Record<string, boolean>
  errors: Record<string, IApiFailure | undefined>
  pending: boolean
  pendingMutation: TCatalogMutation | null
  getError: (menuId: string) => IApiFailure | undefined
  loadMenu: (menuId: string, append?: boolean) => Promise<void>
  cancelAppend: (menuId: string) => void
  mutate: (command: TCatalogMutation, image?: File) => Promise<TCatalogRequestResult | null>
}
