import type { ReactElement } from "react"
import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import ProductSearch from "@/components/admin/catalog/ProductSearch"
import { Button } from "@/components/ui/button"

interface IProps {
  title: string
  count?: number
  query: string
  reloading: boolean
  reloadDisabled: boolean
  addDisabled: boolean
  onSearch: (query: string) => void
  onReload: () => void
  onAdd?: () => void
}

const ProductCatalogToolbar = ({
  title,
  count,
  query,
  reloading,
  reloadDisabled,
  addDisabled,
  onSearch,
  onReload,
  onAdd,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {count !== undefined && (
            <p className="mt-1 text-sm text-muted-foreground">{t("productCount", { count })}</p>
          )}
        </div>
        <Button
          variant="outline"
          disabled={reloadDisabled}
          loading={reloading}
          onClick={onReload}
        >
          {t("reloadCatalog")}
        </Button>
      </div>
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto] md:grid-cols-2 2xl:grid-cols-3">
        <ProductSearch
          query={query}
          onSearch={onSearch}
        />
        {onAdd && (
          <Button
            onClick={onAdd}
            disabled={addDisabled}
            size="lg"
            className="h-11 shrink-0 px-5 text-sm md:col-start-2 md:justify-self-end 2xl:col-start-3"
          >
            <Plus aria-hidden="true" />
            {t("addProduct")}
          </Button>
        )}
      </div>
    </header>
  )
}

export default ProductCatalogToolbar
