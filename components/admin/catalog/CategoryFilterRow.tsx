import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import CatalogEditButton from "@/components/admin/catalog/CatalogEditButton"
import CategoryThumbnail from "@/components/shared/catalog/CategoryThumbnail"
import { cn } from "@/lib/utils"

interface IProps {
  name: string
  imageURL?: string | null
  count?: number
  selected: boolean
  pending?: boolean
  onSelect: () => void
  onEdit?: () => void
}

const CategoryFilterRow = ({
  name,
  imageURL,
  count,
  selected,
  pending = false,
  onSelect,
  onEdit,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <div
      aria-busy={pending}
      className={cn(
        "group/card flex h-14 min-w-0 items-center rounded-lg border transition-colors duration-200 aria-busy:opacity-65 motion-reduce:transition-none",
        selected
          ? "border-transparent bg-category-selected text-primary-foreground hover:bg-category-selected-hover"
          : "bg-card hover:bg-accent"
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        disabled={pending}
        aria-pressed={selected}
        aria-label={name}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default"
      >
        <CategoryThumbnail
          imageURL={imageURL}
          sizes="40px"
          selected={selected}
          className="size-10 rounded-md"
        />
        <span className="line-clamp-2 min-w-0 flex-1 text-sm leading-5 font-medium">
          {name.replace(/([•·/])(?=\S)/g, "$1\u200b")}
        </span>
        {count !== undefined && (
          <span
            className={cn(
              "shrink-0 text-xs",
              selected ? "text-primary-foreground/75" : "text-muted-foreground"
            )}
          >
            {count}
          </span>
        )}
      </button>
      {onEdit ? (
        <CatalogEditButton
          disabled={pending}
          onEdit={onEdit}
          label={`${t("editCategory")}: ${name}`}
          className="mr-3"
        />
      ) : (
        <span
          aria-hidden="true"
          className="mr-3 size-7.5 shrink-0"
        />
      )}
    </div>
  )
}

export default CategoryFilterRow
