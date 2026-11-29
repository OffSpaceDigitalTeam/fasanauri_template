import type { ZodType } from "zod"
import type { TCatalogMutation, TCatalogRequestResult } from "@/types/admin/api/backend"

export type TCatalogRequest = (
  menuId: string,
  command?: TCatalogMutation,
  offset?: number,
  image?: File
) => Promise<TCatalogRequestResult>

export type TBackendMethod = "GET" | "POST" | "PUT" | "DELETE"
export type TBackendClient = <T>(
  path: string,
  schema: ZodType<T>,
  method?: TBackendMethod,
  body?: unknown,
  signal?: AbortSignal
) => Promise<T>
