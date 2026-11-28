"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import ModifierManager from "@/components/admin/catalog/ModifierManager"
import { useCompany } from "@/hooks/admin/useCompany"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"
import type { TLocale } from "@/types/locale"
import type { IProduct } from "@/types/admin/product"
import type { IAdminModifierGroup, TLabelTranslations } from "@/types/admin/api/catalog"

interface IProps {
  product: IProduct
  groups: IAdminModifierGroup[]
  canEdit: boolean
  pending: boolean
}

const getGroupName = (translations: Partial<TLabelTranslations>, locale: TLocale): string => {
  return translations[locale] ?? translations.ka ?? translations.en ?? translations.ru ?? ""
}

const ProductModifierGroups = ({
  product,
  groups,
  canEdit,
  pending,
}: IProps): ReactElement | null => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const { menu } = useCompanyScope()
  const { mutate, pendingMutation } = useCompany()
  const [draft, setDraft] = useState<string[] | null>(null)
  const [query, setQuery] = useState("")

  if (!menu) {
    return null
  }

  const names = new Map(
    groups.map((group) => [group.id, getGroupName(group.translations, locale) || group.id])
  )

  const nameCounts = new Map<string, number>()

  for (const name of names.values()) {
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1)
  }

  const attached = product.groupIds.flatMap((id) =>
    names.has(id) ? [{ id, name: names.get(id)! }] : []
  )

  const selected = draft ?? product.groupIds
  const search = query.trim().normalize("NFKC").toLocaleLowerCase(locale)
  const candidates = groups.filter(
    (group) =>
      selected.includes(group.id) ||
      names.get(group.id)?.normalize("NFKC").toLocaleLowerCase(locale).includes(search)
  )

  const edit = (): void => {
    setQuery("")
    setDraft(product.groupIds)
  }

  const toggle = (id: string): void => {
    setDraft(
      selected.includes(id) ? selected.filter((groupId) => groupId !== id) : [...selected, id]
    )
  }

  const save = async (): Promise<void> => {
    const saved = await mutate({
      operation: "itemModifierGroups",
      menuId: menu.id,
      itemId: product.id,
      groupIds: selected,
    })

    if (saved) {
      setDraft(null)
    }
  }

  return (
    <div className="space-y-3 border-t p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{t("modifierGroups")}</h3>
        {canEdit && !draft && groups.length > 0 && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={edit}
          >
            {t("editModifierGroups")}
          </Button>
        )}
      </div>
      {!draft &&
        (attached.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {attached.map(({ id, name }) => (
              <li
                key={id}
                className="rounded-md bg-muted px-2 py-1 text-xs"
              >
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t("noModifierGroups")}</p>
        ))}
      {draft && (
        <>
          <Input
            type="search"
            aria-label={t("searchModifierGroups")}
            placeholder={t("searchModifierGroups")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <fieldset
            disabled={pending}
            aria-label={t("modifierGroups")}
            className="max-h-48 space-y-2 overflow-y-auto"
          >
            {candidates.map((group) => {
              const checked = selected.includes(group.id)
              const name = names.get(group.id) ?? group.id
              const duplicate = (nameCounts.get(name) ?? 0) > 1

              return (
                <label
                  key={group.id}
                  className="flex items-start gap-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!checked && selected.length >= 100}
                    onChange={() => toggle(group.id)}
                    className="mt-0.5 size-4 shrink-0 accent-primary"
                  />
                  <span>
                    {name}
                    {duplicate && (
                      <span className="ml-2 font-mono text-xs text-muted-foreground">
                        {group.id.slice(-8)}
                      </span>
                    )}
                  </span>
                </label>
              )
            })}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={pending}
              loading={pendingMutation?.operation === "itemModifierGroups"}
              onClick={() => void save()}
            >
              {t("saveChanges")}
            </Button>
            <Button
              type="button"
              disabled={pending}
              variant="outline"
              onClick={() => setDraft(null)}
            >
              {t("cancel")}
            </Button>
          </div>
        </>
      )}
      {canEdit && !draft && (
        <ModifierManager
          key={menu.id}
          menuId={menu.id}
          groups={groups}
          pending={pending}
        />
      )}
    </div>
  )
}

export default ProductModifierGroups
