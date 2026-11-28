"use client"

import type { Dispatch, ReactElement, SetStateAction } from "react"

import CatalogProductDialog from "@/components/admin/catalog/CatalogProductDialog"
import CategoryEditor from "@/components/admin/catalog/CategoryEditor"
import { useCatalogDialogMutation } from "@/hooks/admin/useCatalogDialogMutation"
import { useCompany } from "@/hooks/admin/useCompany"
import { useRetainedDialogContent } from "@/hooks/admin/useRetainedDialogContent"
import { useSaveCatalogCategory } from "@/hooks/admin/useSaveCatalogCategory"
import { useSaveCatalogProduct } from "@/hooks/admin/useSaveCatalogProduct"
import { getEffectiveAvailability } from "@/lib/admin/products/getEffectiveAvailability"
import { reopenCatalogDialog } from "@/lib/admin/products/reopenCatalogDialog"
import type { TBackendLocation } from "@/types/admin/api/backend"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"
import type { TCatalogDialog } from "@/types/admin/catalogDialog"
import type { ICategory } from "@/types/admin/category"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  menuId: string
  products: IProduct[]
  visibleProducts: IProduct[]
  categories: ICategory[]
  locations: TBackendLocation[]
  groups: IAdminModifierGroup[]
  canEdit: boolean
  pendingProductId?: string
  dialog: TCatalogDialog | null
  setDialog: Dispatch<SetStateAction<TCatalogDialog | null>>
}

const CatalogDialogs = ({
  menuId,
  products,
  visibleProducts,
  categories,
  locations,
  groups,
  canEdit,
  pendingProductId,
  dialog,
  setDialog,
}: IProps): ReactElement => {
  const { mutate, pending, errors, loading } = useCompany()
  const write = useCatalogDialogMutation()
  const activeProduct = dialog?.kind === "product" ? dialog : null
  const activeCategory = dialog?.kind === "category" ? dialog : null
  const saveProduct = useSaveCatalogProduct({ menuId, activeProduct, setDialog })
  const saveCategory = useSaveCatalogCategory({ menuId, activeCategory, setDialog })
  const [productView, finishProductTransition] = useRetainedDialogContent(activeProduct)
  const [categoryView, finishCategoryTransition] = useRetainedDialogContent(activeCategory)
  const productId = productView?.product?.id
  const product = productId
    ? (visibleProducts.find(({ id }) => id === productId) ??
      products.find(({ id }) => id === productId) ??
      productView?.product)
    : undefined

  const blocked =
    loading[menuId] ||
    ["apiSavedReload", "apiMutationUncertain"].includes(errors[menuId]?.code ?? "")

  const available =
    product &&
    (locations.length
      ? locations.some((location) =>
          getEffectiveAvailability(product.id, product.available, location)
        )
      : product.available)

  const reopen = (view: TCatalogDialog): void => {
    setDialog((current) => reopenCatalogDialog(current, view))
  }

  const changeAvailability = (available: boolean): void => {
    if (product && locations.length) {
      void write(
        {
          operation: "menuAvailability",
          menuId,
          itemId: product.id,
          available,
        },
        () => reopen({ kind: "product", product, editing: false })
      )
    }
  }

  const toggleVisibility = (): void => {
    if (product) {
      void mutate({
        operation: "visibility",
        menuId,
        itemId: product.id,
        visible: !product.visible,
      })
    }
  }

  const editProduct = (): void => {
    if (product) {
      setDialog({ kind: "product", product, editing: true })
    }
  }

  const cancelProductEdit = (): void => {
    setDialog(product ? { kind: "product", product, editing: false } : null)
  }

  const close = (view: TCatalogDialog): void =>
    setDialog((current) => (current === view ? null : current))

  return (
    <>
      {categoryView && (
        <CategoryEditor
          key={categoryView.category?.id ?? "new"}
          open={activeCategory !== null}
          onOpenChangeComplete={finishCategoryTransition}
          category={categoryView.category}
          draft={categoryView.draft}
          initialImage={categoryView.image}
          menuId={menuId}
          pending={pending || blocked}
          onClose={() => close(categoryView)}
          onSave={saveCategory}
          sortOrder={
            categoryView.draft?.sortOrder ??
            Math.max(-1, ...categories.map((item) => item.sortOrder)) + 1
          }
        />
      )}
      {productView && (
        <CatalogProductDialog
          key={productId ?? "new"}
          menuId={menuId}
          open={activeProduct !== null}
          view={productView}
          product={product}
          categories={categories}
          groups={groups}
          available={available}
          hasAvailabilityControl={locations.length > 0}
          sortOrder={Math.max(-1, ...products.map((item) => item.sortOrder)) + 1}
          canEdit={canEdit}
          blocked={blocked}
          applying={Boolean(productId && pendingProductId === productId)}
          onOpenChangeComplete={finishProductTransition}
          onClose={() => close(productView)}
          onEdit={editProduct}
          onCancelEdit={cancelProductEdit}
          onSave={saveProduct}
          onToggleHidden={toggleVisibility}
          onChangeAvailability={changeAvailability}
        />
      )}
    </>
  )
}

export default CatalogDialogs
