import type { ReactElement } from "react"
import { useFormatter, useLocale, useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import type { TModifierOption } from "@/types/admin/api/backend"

interface IProps {
  options: TModifierOption[]
  defaultCount: number
  pending: boolean
  pendingId?: string
  onEdit?: (option: TModifierOption) => void
}

const ModifierOptionsList = ({
  options,
  defaultCount,
  pending,
  pendingId,
  onEdit,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const format = useFormatter()
  const defaults = new Set(
    options
      .filter(({ available }) => available)
      .slice(0, defaultCount)
      .map(({ id }) => id)
  )

  if (options.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("noModifierOptions")}</p>
  }

  return (
    <ul className="divide-y">
      {options.map((option) => {
        const { translations } = option
        const label =
          translations[locale] ?? translations.ka ?? translations.en ?? translations.ru ?? option.id

        return (
          <li
            key={option.id}
            aria-busy={option.id === pendingId}
            className="flex items-center justify-between gap-3 py-2 text-sm transition-opacity aria-busy:opacity-65 motion-reduce:transition-none"
          >
            <span>
              {label}
              {defaults.has(option.id) && (
                <span className="block text-xs text-muted-foreground">
                  {t("modificationDefaultChoice")}
                </span>
              )}
            </span>
            <span className="ml-auto text-right text-muted-foreground">
              <span className="block">
                {format.number(option.priceDeltaTetri / 100, {
                  style: "currency",
                  currency: "GEL",
                })}
              </span>
              {!option.available && <span className="block text-xs">{t("unavailable")}</span>}
            </span>
            {onEdit && (
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => onEdit(option)}
              >
                {t("editModifierOption")}
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default ModifierOptionsList
