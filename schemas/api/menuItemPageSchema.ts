import { z } from "zod"
import { LOCALES } from "@/constants/locales"
import { backendPageSchema } from "@/schemas/api/backendPageSchema"
import { menuItemSummarySchema } from "@/schemas/api/locationMenuSchema"

export const menuItemPageSchema = backendPageSchema(menuItemSummarySchema).extend({
  locationId: z.uuid(),
  menuId: z.uuid(),
  locale: z.enum(LOCALES),
})
