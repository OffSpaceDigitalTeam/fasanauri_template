"use client"

import { useRef, useState } from "react"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { ChevronDown, Plus } from "lucide-react"

import CategoryFilterRow from "@/components/admin/catalog/CategoryFilterRow"
import ProductSearch from "@/components/admin/catalog/ProductSearch"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import type { ICategory } from "@/types/admin/category"
import type { IProduct } from "@/types/admin/product"

interface IProps {
  products: IProduct[]
  countsReady: boolean
  categories: ICategory[]
  selected: string
  pendingId?: string
  pending: boolean
  onSelect: (categoryId: string) => void
  onEdit?: (category: ICategory) => void
  onAdd?: () => void
}

const CategoryFilter = ({
  products,
  countsReady,
  categories,
  selected,
  pendingId,
  pending,
  onSelect,
  onEdit,
  onAdd,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()

  const trigger = useRef<HTMLButtonElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [query, setQuery] = useState("")

  const search = query.trim().normalize("NFKC").toLocaleLowerCase(locale)
  const matches = categories.filter((category) =>
    category.name.normalize("NFKC").toLocaleLowerCase(locale).includes(search)
  )

  const selectedName = categories.find(({ id }) => id === selected)?.name ?? t("allProducts")

  const selectCategory = (categoryId: string): void => {
    if (trigger.current?.getClientRects().length) {
      setExpanded(false)
      trigger.current.focus({ preventScroll: true })
    }

    onSelect(categoryId)
  }

  return (
    <Collapsible
      render={<aside aria-label={t("categories")} />}
      open={expanded}
      onOpenChange={setExpanded}
      className="min-w-0 rounded-xl border bg-card p-4"
    >
      <h2 className="text-lg font-semibold">
        <span className="hidden xl:inline">{t("categories")}</span>
        <CollapsibleTrigger
          ref={trigger}
          aria-label={t(expanded ? "collapseCategories" : "expandCategories")}
          className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md text-left focus-visible:outline-2 focus-visible:outline-ring xl:hidden"
        >
          <span className="min-w-0">
            <span className="block">{t("categories")}</span>
            <span className="block truncate text-sm font-normal text-muted-foreground">
              {selectedName}
            </span>
          </span>
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-background group-hover:bg-muted group-aria-expanded:bg-muted">
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
            />
          </span>
        </CollapsibleTrigger>
      </h2>
      {/* keeps the same category controls mounted in the desktop sidebar. */}
      <CollapsibleContent
        keepMounted
        hidden={false}
        className={cn(
          "grid grid-rows-[1fr] max-xl:overflow-hidden",
          "max-xl:motion-safe:transition-[grid-template-rows,opacity,visibility] max-xl:motion-safe:duration-250 max-xl:motion-safe:ease-in-out",
          "max-xl:data-closed:pointer-events-none max-xl:data-closed:invisible max-xl:data-closed:grid-rows-[0fr] max-xl:data-closed:opacity-0"
        )}
      >
        <div className="min-h-0">
          <div className="space-y-3 pt-4">
            <ProductSearch
              query={query}
              onSearch={setQuery}
              categories
            />
            <div className="grid gap-2 min-[520px]:grid-cols-2 xl:grid-cols-1">
              <CategoryFilterRow
                name={t("allProducts")}
                selected={selected === "all"}
                count={countsReady ? products.length : undefined}
                onSelect={() => selectCategory("all")}
              />
              {matches.map((category) => (
                <CategoryFilterRow
                  key={category.id}
                  name={category.name}
                  imageURL={category.imageURL ?? undefined}
                  selected={selected === category.id}
                  count={
                    countsReady
                      ? products.filter((product) => product.categoryId === category.id).length
                      : undefined
                  }
                  pending={pendingId === category.id}
                  onSelect={() => selectCategory(category.id)}
                  onEdit={onEdit ? () => onEdit(category) : undefined}
                />
              ))}
            </div>
            {search && matches.length === 0 && (
              <p
                className="px-1 text-sm text-muted-foreground"
                role="status"
              >
                {t("noMatchingCategories")}
              </p>
            )}
            {onAdd && (
              <Button
                variant="outline"
                onClick={onAdd}
                disabled={pending}
                className="h-14 w-full"
              >
                <Plus aria-hidden="true" />
                {t("addCategory")}
              </Button>
            )}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export default CategoryFilter
