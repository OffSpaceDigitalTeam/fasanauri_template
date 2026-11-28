import type { IAdminCategory, TLabelTranslations } from "@/types/admin/api/catalog"

export interface ICategory extends Omit<IAdminCategory, "items" | "translations"> {
  translations: TLabelTranslations
  name: string
  imageURL: string | null
}
