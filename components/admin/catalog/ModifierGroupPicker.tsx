import type { ReactElement } from "react"
import { Check } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { getCatalogLabel } from "@/lib/admin/products/getCatalogLabel"
import { cn } from "@/lib/utils"
import type { IAdminModifierGroup } from "@/types/admin/api/catalog"

interface IProps {
  groups: IAdminModifierGroup[]
  value: string
  pending: boolean
  onSelect: (id: string) => void
}

const ModifierGroupPicker = ({ groups, value, pending, onSelect }: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const entries = groups.map(({ id, translations }) => ({
    id,
    name: getCatalogLabel(translations, locale) ?? id,
  }))

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("noModifierGroups")}</p>
  }

  return (
    <ul
      aria-label={t("modifierGroups")}
      className="max-h-44 space-y-1 overflow-y-auto rounded-lg border bg-background p-1"
    >
      {entries.map(({ id, name }) => (
        <li key={id}>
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
  )
}

export default ModifierGroupPicker
