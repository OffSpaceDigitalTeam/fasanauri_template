import type { z } from "zod"
import type { restaurantSchema, locationSummarySchema } from "@/schemas/admin/api/catalogSchema"
import type { TMenuSummary } from "@/types/admin/api/backend"
import type { TBackendClient } from "@/types/admin/api/client"
import type { TStaffRole } from "@/types/admin/company"

export interface IAdminContext {
  restaurant: z.infer<typeof restaurantSchema>
  role: TStaffRole
  locations: z.infer<typeof locationSummarySchema>[]
  menus: TMenuSummary[]
  client: TBackendClient
  path: string
}
