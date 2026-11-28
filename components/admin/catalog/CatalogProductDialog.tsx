"use client"

import type { ReactElement } from "react"
import { Eye, EyeOff, Pencil } from "lucide-react"
import { useTranslations } from "next-intl"

import AvailabilitySwitch from "@/components/admin/catalog/AvailabilitySwitch"
import CatalogFeedback from "@/components/admin/catalog/CatalogFeedback"
import ProductDetails from "@/components/admin/catalog/ProductDetails"
import ProductForm from "@/components/admin/catalog/ProductForm"
import DetailsModal from "@/components/admin/shared/DetailsModal"
import FormFooter from "@/components/admin/shared/FormFooter"
import { Button } from "@/components/ui/button"
import { useCompany } from "@/hooks/admin/useCompany"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"
import type { ICatalogProductDialog, TSaveCatalogProduct } from "@/types/admin/catalogDialog"
import type { ICategory } from "@/types/admin/category"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  menuId: string
  open: boolean
  view: ICatalogProductDialog
  product?: IProduct
  categories: ICategory[]
  groups: IAdminModifierGroup[]
  available?: boolean
  hasAvailabilityControl: boolean
  sortOrder: number
  canEdit: boolean
  blocked: boolean
  applying: boolean
  onOpenChangeComplete: (open: boolean) => void
  onClose: () => void
  onEdit: () => void
  onCancelEdit: () => void
  onSave: TSaveCatalogProduct
  onToggleHidden: () => void
  onChangeAvailability: (available: boolean) => void
}

const CatalogProductDialog = ({
  menuId,
  open,
  view,
  product,
  categories,
  groups,
  available,
  hasAvailabilityControl,
  sortOrder,
  canEdit,
  blocked,
  applying,
  onOpenChangeComplete,
  onClose,
  onEdit,
  onCancelEdit,
  onSave,
  onToggleHidden,
  onChangeAvailability,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const { pending, pendingMutation } = useCompany()
  const command = pendingMutation?.menuId === menuId ? pendingMutation : null
  const changingAvailability =
    command?.operation === "menuAvailability" && command.itemId === product?.id

  const savingEdit = command?.operation === "updateItem" && command.itemId === product?.id
  const saving = savingEdit || (command?.operation === "createItem" && !product)
  const busy = blocked || pending
  const hasAvailabilityAction = Boolean(product && hasAvailabilityControl)
  const editMode = view.editing && canEdit
  const title = product ? product.name || t("editProduct") : t("addProduct")
  const description = categories.find((category) => category.id === product?.categoryId)?.name

  return (
    <DetailsModal
      open={open}
      onClose={onClose}
      onOpenChangeComplete={onOpenChangeComplete}
      title={title}
      description={description}
      bodyMode={editMode ? "edit" : "view"}
      className="h-full"
      footer={
        !editMode && (
          <>
            <CatalogFeedback
              menuId={menuId}
              inDialog
            />
            {(hasAvailabilityAction || (canEdit && product)) && (
              <FormFooter>
                {hasAvailabilityAction && (
                  <AvailabilitySwitch
                    label={t("available")}
                    hint={t("menuAvailabilityHint")}
                    checked={Boolean(available)}
                    disabled={blocked || (pending && !changingAvailability)}
                    pending={changingAvailability}
                    onChange={onChangeAvailability}
                  />
                )}
                {canEdit && product && (
                  <div className="ml-auto flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="lg"
                      disabled={blocked || (pending && !changingAvailability)}
                      onClick={onEdit}
                    >
                      <Pencil aria-hidden="true" />
                      {t("editProduct")}
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      variant="outline"
                      disabled={busy}
                      loading={command?.operation === "visibility" && applying}
                      onClick={onToggleHidden}
                    >
                      {product.visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                      {t(product.visible ? "hideProduct" : "showProduct")}
                    </Button>
                  </div>
                )}
              </FormFooter>
            )}
          </>
        )
      }
    >
      {editMode ? (
        <ProductForm
          categories={categories}
          initialProduct={product ?? view.product}
          initialImage={view.image}
          draft={view.draft}
          available={available}
          pending={blocked || (pending && !savingEdit)}
          saving={saving}
          menuId={menuId}
          sortOrder={view.draft?.sortOrder ?? sortOrder}
          onAddProduct={onSave}
          onCancel={onCancelEdit}
        />
      ) : (
        product && (
          <ProductDetails
            product={product}
            available={Boolean(available)}
            groups={groups}
            pending={busy}
            applying={applying}
            canEdit={canEdit}
          />
        )
      )}
    </DetailsModal>
  )
}

export default CatalogProductDialog
