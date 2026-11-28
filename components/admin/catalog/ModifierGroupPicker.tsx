import { useState } from "react"
import type { ReactElement } from "react"
import { Check, Pencil, Plus } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"

interface IProps {
  groups: IAdminModifierGroup[]
  value: string
  pending: boolean
  pendingId?: string
  onSelect: (id: string) => void
  onAdd: () => void
  onEdit?: () => void
}

const ModifierGroupPicker = ({
  groups,
  value,
  pending,
  pendingId,
  onSelect,
  onAdd,
  onEdit,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const [query, setQuery] = useState("")
  const search = query.trim().normalize("NFKC").toLocaleLowerCase(locale)
  const entries = groups.map(({ id, translations }) => ({
    id,
    name: translations[locale] ?? translations.ka ?? translations.en ?? translations.ru ?? id,
  }))

  const matches = entries.filter(
    ({ id, name }) =>
      id === pendingId || name.normalize("NFKC").toLocaleLowerCase(locale).includes(search)
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {groups.length > 0 && (
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t("searchModifierGroups")}
            placeholder={t("searchModifierGroups")}
            className="h-10 min-w-32 flex-1"
          />
        )}
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onAdd}
          className="h-10"
        >
          <Plus aria-hidden="true" />
          {t("addModifierGroup")}
        </Button>
      </div>
      {matches.length > 0 ? (
        <ul
          aria-label={t("optionGroupList")}
          className="max-h-44 space-y-1 overflow-y-auto rounded-lg border bg-background p-1"
        >
          {matches.map(({ id, name }) => (
            <li
              key={id}
              aria-busy={id === pendingId}
              className="aria-busy:opacity-65"
            >
              <Button
                type="button"
                variant="ghost"
                aria-pressed={id === value}
                disabled={pending}
                onClick={() => onSelect(id)}
                className={cn("min-h-9 w-full justify-start gap-2", id === value && "bg-muted")}
              >
                <span className="min-w-0 truncate">{name}</span>
                {entries.some((entry) => entry.id !== id && entry.name === name) && (
                  <span className="font-mono text-xs text-muted-foreground">{id.slice(-8)}</span>
                )}
                {id === value && (
                  <Check
                    className="ml-auto size-4"
                    aria-hidden="true"
                  />
                )}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t(groups.length ? "noMatchingModifierGroups" : "noModifierGroupsInMenu")}
        </p>
      )}
      {onEdit && (
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" />
          {t("editModifierGroup")}
        </Button>
      )}
    </div>
  )
}

export default ModifierGroupPicker
