"use client"

import { useId } from "react"
import { useLocale, useTranslations } from "next-intl"
import { formatPrice } from "@/lib/formatPrice"
import type { IModifierGroup } from "@/types/api/catalog"
import type { ReactElement } from "react"
interface IProps {
  group: IModifierGroup
  selected: string[]
  onChange: (group: IModifierGroup, ids: string[]) => void
}
const ProductModifierGroup = ({ group, selected, onChange }: IProps): ReactElement | null => {
  const t = useTranslations("Menu")
  const locale = useLocale()
  const descriptionId = useId()
  const selectedIds = group.options
    .filter((option) => selected.includes(option.id))
    .map(({ id }) => id)

  const single = group.maxSelections === 1
  const requiredSingle = single && group.minSelections === 1
  const maximum = Math.min(group.maxSelections, group.options.length)

  if (maximum === 0) {
    return null
  }

  const toggle = (id: string, checked: boolean): void => {
    const next = checked
      ? single
        ? [id]
        : [...selectedIds, id]
      : selectedIds.filter((value) => value !== id)

    if (next.length <= maximum) {
      onChange(group, next)
    }
  }

  return (
    <fieldset
      aria-describedby={descriptionId}
      className="min-w-0 space-y-2"
    >
      <legend className="text-sm font-medium">{group.name}</legend>
      <p
        id={descriptionId}
        className="text-xs text-muted-foreground"
      >
        {t(group.minSelections > 0 ? "modificationRequired" : "modificationOptional")} ·{" "}
        {group.minSelections === maximum
          ? t("chooseExactly", { count: maximum })
          : group.minSelections === 0
            ? t("chooseUpTo", { count: maximum })
            : t("selectionLimits", { minimum: group.minSelections, maximum })}
      </p>
      <div className="overflow-hidden rounded-lg border">
        {group.options.map((option) => {
          const checked = selectedIds.includes(option.id)

          return (
            <label
              key={option.id}
              className="flex min-h-11 cursor-pointer items-center gap-3 border-b px-3 py-2 text-sm last:border-b-0 has-[:checked]:bg-muted has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55"
            >
              <input
                type={requiredSingle ? "radio" : "checkbox"}
                name={requiredSingle ? descriptionId : undefined}
                checked={checked}
                disabled={!single && !checked && selectedIds.length >= maximum}
                onChange={(event) => toggle(option.id, event.target.checked)}
                className="size-4 shrink-0 cursor-inherit accent-primary focus-visible:outline-2 focus-visible:outline-ring"
              />
              <span className="min-w-0 flex-1 break-words">{option.name}</span>
              {option.priceDeltaTetri > 0 && (
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  +{formatPrice(option.priceDeltaTetri, locale)}
                </span>
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default ProductModifierGroup
