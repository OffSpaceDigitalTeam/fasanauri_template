"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import ModifierDisclosure from "@/components/admin/catalog/ModifierDisclosure"
import ModifierGroupForm from "@/components/admin/catalog/ModifierGroupForm"
import ModifierGroupPicker from "@/components/admin/catalog/ModifierGroupPicker"
import ModifierOptionForm from "@/components/admin/catalog/ModifierOptionForm"
import ModifierOptionsList from "@/components/admin/catalog/ModifierOptionsList"
import { useCompany } from "@/hooks/admin/useCompany"
import { useModifierOptions } from "@/hooks/admin/useModifierOptions"
import { previewModifierOptions } from "@/lib/admin/products/previewModifierOptions"
import { PENDING_CREATION_ID } from "@/constants/admin/catalogPagination"
import { MAX_PRICE_TETRI } from "@/constants/admin/validation"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"
import type {
  TModifierGroupWrite,
  TModifierOption,
  TModifierOptionWrite,
} from "@/types/admin/api/backend"

interface IProps {
  menuId: string
  groups: IAdminModifierGroup[]
  pending: boolean
}

const ModifierManager = ({ menuId, groups, pending }: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const { catalogs, mutate, pendingMutation } = useCompany()
  const [groupId, setGroupId] = useState("")
  const [groupEditor, setGroupEditor] = useState<"new" | "edit" | null>(null)
  const [optionEditor, setOptionEditor] = useState<TModifierOption | "new" | null>(null)
  const [revision, setRevision] = useState(0)
  const group = groups.find(({ id }) => id === groupId)
  const verifiedGroup = catalogs[menuId]?.modifierGroups.find(({ id }) => id === groupId)
  const { result, refreshing, replaceOptions } = useModifierOptions(menuId, verifiedGroup, revision)
  const optionsBlocked = pending || refreshing || Boolean(result?.error)
  const command = pendingMutation?.menuId === menuId ? pendingMutation : null
  const pendingGroupId =
    command?.operation === "createModifierGroup"
      ? PENDING_CREATION_ID
      : command?.operation === "updateModifierGroup"
        ? command.groupId
        : undefined

  const pendingOptionId =
    command?.operation === "createModifierOption"
      ? PENDING_CREATION_ID
      : command?.operation === "updateModifierOption"
        ? command.optionId
        : undefined

  const refresh = (): void => setRevision((current) => current + 1)
  const selectGroup = (id: string): void => {
    setGroupId(id)
    setGroupEditor((current) => (current === "edit" ? null : current))
    setOptionEditor(null)
  }

  const openGroupEditor = (mode: "new" | "edit"): void => {
    setOptionEditor(null)
    setGroupEditor(mode)
  }

  const saveGroup = async (data: TModifierGroupWrite): Promise<void> => {
    const success = await mutate(
      groupEditor === "edit" && group
        ? { operation: "updateModifierGroup", menuId, groupId, data }
        : { operation: "createModifierGroup", menuId, data }
    )

    if (success) {
      setGroupEditor(null)
    }
  }

  const saveOption = async (data: TModifierOptionWrite): Promise<void> => {
    if (!group || !optionEditor || optionsBlocked) {
      return
    }

    const success = await mutate(
      optionEditor === "new"
        ? { operation: "createModifierOption", menuId, groupId, data }
        : { operation: "updateModifierOption", menuId, groupId, optionId: optionEditor.id, data }
    )

    if (success && "modifierGroups" in success && success.options?.groupId === groupId) {
      const updatedGroup = success.modifierGroups.find(({ id }) => id === groupId)

      if (updatedGroup) {
        replaceOptions(updatedGroup, success.options.items)
      }

      setOptionEditor(null)
    }
  }

  return (
    <ModifierDisclosure>
      <div className="space-y-4 pt-4">
        <ModifierGroupPicker
          groups={groups}
          value={groupId}
          pending={pending}
          pendingId={pendingGroupId}
          onSelect={selectGroup}
          onAdd={() => openGroupEditor("new")}
          onEdit={group ? () => openGroupEditor("edit") : undefined}
        />
        {groupEditor && (
          <ModifierGroupForm
            key={groupEditor === "new" ? "new" : groupId}
            group={groupEditor === "edit" ? group : undefined}
            pending={pending}
            onSave={saveGroup}
            onCancel={() => setGroupEditor(null)}
          />
        )}
        {group && (
          <>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>{t("modifierMinimum", { count: group.minSelections })}</span>
              <span>{t("modifierMaximum", { count: group.maxSelections })}</span>
            </p>
            {refreshing && (
              <p
                role="status"
                className="text-sm text-muted-foreground"
              >
                {t("loadingModifierOptions")}
              </p>
            )}
            {result?.error && !refreshing && (
              <div className="flex flex-wrap items-center gap-3">
                <p
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {t(getAdminMessageKey(result.error))}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={refresh}
                >
                  {t("retry")}
                </Button>
              </div>
            )}
            {result?.options && (
              <>
                <ModifierOptionsList
                  options={previewModifierOptions(result.options, groupId, command)}
                  pendingId={pendingOptionId}
                  pending={optionsBlocked || Boolean(groupEditor)}
                  onEdit={setOptionEditor}
                />
                {optionEditor ? (
                  <ModifierOptionForm
                    key={optionEditor === "new" ? "new" : optionEditor.id}
                    option={optionEditor === "new" ? undefined : optionEditor}
                    nextSortOrder={Math.min(
                      MAX_PRICE_TETRI,
                      Math.max(-1, ...result.options.map(({ sortOrder }) => sortOrder)) + 1
                    )}
                    pending={pending}
                    saveDisabled={optionsBlocked}
                    onSave={saveOption}
                    onCancel={() => setOptionEditor(null)}
                  />
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={optionsBlocked || Boolean(groupEditor)}
                    onClick={() => setOptionEditor("new")}
                  >
                    {t("addModifierOption")}
                  </Button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </ModifierDisclosure>
  )
}

export default ModifierManager
