"use client"

import { useLocale } from "next-intl"
import type { Dispatch, SetStateAction } from "react"

import { useCatalogDialogMutation } from "@/hooks/admin/useCatalogDialogMutation"
import { getAdminProduct } from "@/lib/admin/products/getAdminProduct"
import { getItemWriteData } from "@/lib/admin/products/getItemWriteData"
import { reopenCatalogDialog } from "@/lib/admin/products/reopenCatalogDialog"
import type {
  ICatalogProductDialog,
  TCatalogDialog,
  TSaveCatalogProduct,
} from "@/types/admin/catalogDialog"

interface IOptions {
  menuId: string
  activeProduct: ICatalogProductDialog | null
  setDialog: Dispatch<SetStateAction<TCatalogDialog | null>>
}

export const useSaveCatalogProduct = ({
  menuId,
  activeProduct,
  setDialog,
}: IOptions): TSaveCatalogProduct => {
  const locale = useLocale()
  const write = useCatalogDialogMutation()

  return async (draft, { image, keepImage, applyAvailabilityToLocations, draftMatches }) => {
    if (!activeProduct?.editing) {
      return false
    }

    const data = getItemWriteData(draft)
    const reopen = (view: ICatalogProductDialog): void => {
      setDialog((current) => reopenCatalogDialog(current, view))
    }

    const result = await write(
      activeProduct.product
        ? {
            operation: "updateItem",
            menuId,
            itemId: draft.id,
            data,
            keepImage: keepImage ? true : undefined,
            applyAvailabilityToLocations,
          }
        : { operation: "createItem", menuId, data },
      () => reopen({ ...activeProduct, draft, image }),
      { name: draft.name, image }
    )

    if (!result || !("menu" in result)) {
      return false
    }

    if (result.imageUploadFailure && "itemId" in result.imageUploadFailure) {
      const { itemId } = result.imageUploadFailure
      const item = result.menu.categories
        .flatMap(({ items }) => items)
        .find(({ id }) => id === itemId)

      const product = item ? getAdminProduct(item, locale) : { ...draft, id: itemId }
      const retry: ICatalogProductDialog = { kind: "product", editing: true, product, image }

      setDialog((current) => (current === activeProduct && draftMatches() ? retry : current))

      return false
    }

    setDialog((current) =>
      current === activeProduct && draftMatches()
        ? activeProduct.product
          ? { kind: "product", product: draft, editing: false }
          : null
        : current
    )

    return true
  }
}
