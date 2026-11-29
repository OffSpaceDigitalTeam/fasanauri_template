"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"

import ModifierGroupForm from "@/components/admin/catalog/ModifierGroupForm"
import ModifierGroupPicker from "@/components/admin/catalog/ModifierGroupPicker"
import ProductModificationOptions from "@/components/admin/catalog/ProductModificationOptions"
import { Button } from "@/components/ui/button"
import { MAX_PRODUCT_MODIFICATIONS } from "@/constants/admin/catalogPagination"
import { useCompany } from "@/hooks/admin/useCompany"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"
import { getProductModifications } from "@/lib/admin/products/getProductModifications"
import type { TModifierGroupWrite } from "@/types/admin/api/backend"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  product: IProduct
  groups: IAdminModifierGroup[]
  canEdit: boolean
  pending: boolean
}

const ModifierManager = ({ product, groups, canEdit, pending }: IProps): ReactElement | null => {
  const t = useTranslations("Admin")
  const { menu } = useCompanyScope()
  const { mutate } = useCompany()
  const [groupId, setGroupId] = useState("")
  const [editor, setEditor] = useState<"new" | "edit" | null>(null)
  const modifications = getProductModifications(product.groupIds, groups)
  const group = modifications.find(({ id }) => id === groupId)

  if (!menu) {
    return null
  }

  const selectGroup = (id: string): void => {
    setGroupId(groupId === id ? "" : id)
    setEditor(null)
  }

  const saveGroup = async (data: TModifierGroupWrite): Promise<void> => {
    const scope = { menuId: menu.id, itemId: product.id, data }
    const result = await mutate(
      editor === "edit" && group
        ? { ...scope, operation: "updateModifierGroup", groupId }
        : { ...scope, operation: "createModifierGroup" }
    )

    if (result) {
      setEditor(null)

      if ("menu" in result && result.createdModificationId) {
        setGroupId(result.createdModificationId)
      }
    }
  }

  const add = (): void => {
    setGroupId("")
    setEditor("new")
  }

  return (
    <div className="space-y-3 border-t p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{t("modifierGroups")}</h3>
        {canEdit && !editor && (
          <Button
            type="button"
            variant="outline"
            disabled={pending || product.groupIds.length >= MAX_PRODUCT_MODIFICATIONS}
            onClick={add}
          >
            <Plus aria-hidden="true" />
            {t("addModifierGroup")}
          </Button>
        )}
      </div>
      <ModifierGroupPicker
        groups={modifications}
        value={groupId}
        pending={pending}
        onSelect={selectGroup}
      />
      {editor && (
        <ModifierGroupForm
          key={editor === "new" ? "new" : groupId}
          group={editor === "edit" ? group : undefined}
          pending={pending}
          onSave={saveGroup}
          onCancel={() => setEditor(null)}
        />
      )}
      {group && !editor && (
        <ProductModificationOptions
          key={group.id}
          menuId={menu.id}
          itemId={product.id}
          group={group}
          canEdit={canEdit}
          pending={pending}
          onEdit={() => setEditor("edit")}
        />
      )}
    </div>
  )
}

export default ModifierManager
