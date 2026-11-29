import type { z } from "zod"
import type {
  catalogResponseSchema,
  itemWriteSchema,
  menuSchema,
  locationSchema,
  menuSummarySchema,
  adminItemPageSchema,
  modifierGroupWriteSchema,
  modifierOptionWriteSchema,
  modifierOptionSchema,
  itemModificationDetailsSchema,
  modifierMutationResponseSchema,
  availabilityMutationResponseSchema,
  menuAvailabilityMutationResponseSchema,
} from "@/schemas/admin/api/catalogSchema"
import type { mutationSchema } from "@/schemas/admin/api/mutationSchema"

export type TBackendMenu = z.infer<typeof menuSchema>
export type TBackendLocation = z.infer<typeof locationSchema>
export type TMenuSummary = z.infer<typeof menuSummarySchema>
export type TItemWrite = z.infer<typeof itemWriteSchema>
export type TCatalogResponse = z.infer<typeof catalogResponseSchema>
export type TCatalogRequestResult =
  | TCatalogResponse
  | z.infer<typeof modifierMutationResponseSchema>
  | z.infer<typeof availabilityMutationResponseSchema>
  | z.infer<typeof menuAvailabilityMutationResponseSchema>
export type TAdminItemPage = z.infer<typeof adminItemPageSchema>
export type TCatalogMutation = z.infer<typeof mutationSchema>
export type TModifierGroupWrite = z.infer<typeof modifierGroupWriteSchema>
export type TModifierOptionWrite = z.infer<typeof modifierOptionWriteSchema>
export type TModifierOption = z.infer<typeof modifierOptionSchema>
export type TItemModificationDetails = z.infer<typeof itemModificationDetailsSchema>
export interface IApiIssue {
  path: string
  message: string
}
export interface IApiFailure {
  code: string
  issues: IApiIssue[]
  source: "read" | "append" | "mutation"
  operation?: TCatalogMutation["operation"]
}
