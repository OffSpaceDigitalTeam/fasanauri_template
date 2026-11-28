"use client"

import { useLocale } from "next-intl"
import type { Dispatch, SetStateAction } from "react"

import { useCatalogDialogMutation } from "@/hooks/admin/useCatalogDialogMutation"
import { getAdminCategory } from "@/lib/admin/products/getAdminCategory"
import { reopenCatalogDialog } from "@/lib/admin/products/reopenCatalogDialog"
import type {
  ICatalogCategoryDialog,
  TCatalogDialog,
  TSaveCatalogCategory,
} from "@/types/admin/catalogDialog"

interface IOptions {
  menuId: string
  activeCategory: ICatalogCategoryDialog | null
  setDialog: Dispatch<SetStateAction<TCatalogDialog | null>>
}

export const useSaveCatalogCategory = ({
  menuId,
  activeCategory,
  setDialog,
}: IOptions): TSaveCatalogCategory => {
  const locale = useLocale()
  const write = useCatalogDialogMutation()

  return async (draft, { image, removeImage }) => {
    if (!activeCategory) {
      return false
    }

    const { translations, visible, sortOrder } = draft
    const data = { translations, visible, sortOrder }
    const reopen = (): void => {
      setDialog((current) => reopenCatalogDialog(current, { ...activeCategory, draft, image }))
    }

    const result = await write(
      activeCategory.category
        ? {
            operation: "updateCategory",
            menuId,
            categoryId: draft.id,
            data: { ...data, removeImage: removeImage ? true : undefined },
          }
        : { operation: "createCategory", menuId, data },
      reopen,
      { name: draft.name, image }
    )

    if (!result || !("menu" in result)) {
      return false
    }

    const failure = result.imageUploadFailure

    if (failure && "categoryId" in failure) {
      const saved = result.menu.categories.find(({ id }) => id === failure.categoryId)
      const category = saved
        ? getAdminCategory(saved, locale)
        : { ...draft, id: failure.categoryId }

      const retry: ICatalogCategoryDialog = { kind: "category", category, image }

      setDialog((current) => (current === activeCategory ? retry : current))

      return false
    }

    setDialog((current) => (current === activeCategory ? null : current))

    return true
  }
}
