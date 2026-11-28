"use client"

import type { ChangeEvent, ComponentProps, ReactElement } from "react"
import { useTranslations } from "next-intl"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"

interface IProps {
  query: string
  onSearch: (query: string) => void
  categories?: boolean
  inputProps?: Pick<ComponentProps<"input">, "ref" | "autoComplete" | "maxLength">
}

const ProductSearch = ({
  query,
  onSearch,
  categories = false,
  inputProps,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const changeDraft = (event: ChangeEvent<HTMLInputElement>): void => {
    onSearch(event.target.value)
  }

  return (
    <div className="relative min-w-0">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={query}
        maxLength={100}
        onChange={changeDraft}
        aria-label={t(categories ? "searchCategories" : "search")}
        placeholder={t(categories ? "searchCategoriesPlaceholder" : "searchPlaceholder")}
        className="h-11 pl-9"
        {...inputProps}
      />
    </div>
  )
}

export default ProductSearch
