import { useState } from "react"
import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import ModifierOptionForm from "@/components/admin/catalog/ModifierOptionForm"
import ModifierOptionsList from "@/components/admin/catalog/ModifierOptionsList"
import ConfirmDialog from "@/components/admin/shared/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { MAX_PRICE_TETRI } from "@/constants/admin/validation"
import { PENDING_CREATION_ID } from "@/constants/admin/catalogPagination"
import { useCompany } from "@/hooks/admin/useCompany"
import { useModifierOptions } from "@/hooks/admin/useModifierOptions"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import { previewModifierOptions } from "@/lib/admin/products/previewModifierOptions"
import type { TModifierOption, TModifierOptionWrite } from "@/types/admin/api/backend"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"

interface IProps {
  menuId: string
  itemId: string
  group: IAdminModifierGroup
  canEdit: boolean
  pending: boolean
  onEdit: () => void
}

const ProductModificationOptions = ({
  menuId,
  itemId,
  group,
  canEdit,
  pending,
  onEdit,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const { catalogs, mutate, pendingMutation } = useCompany()
  const [revision, setRevision] = useState(0)
  const [editor, setEditor] = useState<TModifierOption | "new" | null>(null)
  const [confirming, setConfirming] = useState(false)
  const groupId = group.id
  const verifiedGroup = catalogs[menuId]?.modifierGroups.find(({ id }) => id === groupId)
  const { result, refreshing, replaceOptions } = useModifierOptions(
    menuId,
    itemId,
    verifiedGroup,
    revision
  )

  const writable = canEdit && result?.shared === false && !result.error && !refreshing
  const command = pendingMutation?.menuId === menuId ? pendingMutation : null
  const pendingOptionId =
    command?.operation === "createModifierOption"
      ? PENDING_CREATION_ID
      : command?.operation === "updateModifierOption"
        ? command.optionId
        : undefined

  const save = async (data: TModifierOptionWrite): Promise<void> => {
    if (!editor || !writable || pending) {
      return
    }

    const scope = { menuId, itemId, groupId, data }
    const result = await mutate(
      editor === "new"
        ? { ...scope, operation: "createModifierOption" }
        : { ...scope, operation: "updateModifierOption", optionId: editor.id }
    )

    if (result && "modifierGroups" in result && result.options?.groupId === groupId) {
      const updatedGroup = result.modifierGroups.find(({ id }) => id === groupId)

      if (updatedGroup) {
        replaceOptions(updatedGroup, result.options.items)
      }

      setEditor(null)
    }
  }

  const detach = async (): Promise<void> => {
    await mutate({ operation: "detachItemModification", menuId, itemId, groupId })
    setConfirming(false)
  }

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span>{t("modifierMinimum", { count: group.minSelections })}</span>
        <span>{t("modifierMaximum", { count: group.maxSelections })}</span>
      </p>
      {refreshing && <p role="status">{t("loadingModifierOptions")}</p>}
      {result?.error && !refreshing && (
        <div className="flex flex-wrap items-center gap-2">
          <p
            role="alert"
            className="text-sm text-destructive"
          >
            {t(getAdminMessageKey(result.error))}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setRevision((value) => value + 1)}
          >
            {t("retry")}
          </Button>
        </div>
      )}
      {result?.shared && canEdit && <p className="text-sm">{t("apiSharedModification")}</p>}
      {result?.options && (
        <ModifierOptionsList
          options={previewModifierOptions(result.options, groupId, command)}
          defaultCount={group.minSelections}
          pendingId={pendingOptionId}
          pending={pending || Boolean(editor)}
          onEdit={writable ? setEditor : undefined}
        />
      )}
      {editor && result?.options && (
        <ModifierOptionForm
          key={editor === "new" ? "new" : editor.id}
          option={editor === "new" ? undefined : editor}
          nextSortOrder={Math.min(
            MAX_PRICE_TETRI,
            Math.max(-1, ...result.options.map(({ sortOrder }) => sortOrder)) + 1
          )}
          pending={pending}
          saveDisabled={!writable}
          onSave={save}
          onCancel={() => setEditor(null)}
        />
      )}
      {canEdit && !editor && (
        <div className="flex flex-wrap gap-2">
          {writable && (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setEditor("new")}
              >
                {t("addModifierOption")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={onEdit}
              >
                {t("editModifierGroup")}
              </Button>
            </>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => setConfirming(true)}
          >
            {t("detachModification")}
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("detachModification")}
        description={t("detachModificationDescription")}
      >
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => void detach()}
        >
          {t("detachModification")}
        </Button>
      </ConfirmDialog>
    </div>
  )
}

export default ProductModificationOptions
