import type { IAdminMenuItem, TItemTranslations } from "@/types/admin/api/catalog"
import type { z } from "zod"
import type { createLocalizedProductSchema } from "@/schemas/admin/localizedProductSchema"

export type TLocalizedProductInput = z.infer<ReturnType<typeof createLocalizedProductSchema>>

export type TProductTranslations = TItemTranslations

export interface IProduct extends Omit<IAdminMenuItem, "translations" | "priceMinor"> {
  priceTetri: number
  translations: TProductTranslations
  name: string
  description: string | null
  imageURL: string | null
}
