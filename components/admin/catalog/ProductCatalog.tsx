"use client"

import { useEffect, useRef, useState } from "react"
import type { ReactElement } from "react"
import { Toast } from "@base-ui/react/toast"
import { useTranslations } from "next-intl"
import CategoryFilter from "@/components/admin/catalog/CategoryFilter"
import CatalogDialogs from "@/components/admin/catalog/CatalogDialogs"
import CatalogFeedback from "@/components/admin/catalog/CatalogFeedback"
import CatalogToastViewport from "@/components/admin/catalog/CatalogToastViewport"
import ProductLoadMore from "@/components/admin/catalog/ProductLoadMore"
import ProductCatalogSkeleton from "@/components/admin/catalog/ProductCatalogSkeleton"
import ProductResults from "@/components/admin/catalog/ProductResults"
import ProductCatalogToolbar from "@/components/admin/catalog/ProductCatalogToolbar"
import { useCompany } from "@/hooks/admin/useCompany"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"
import { useCatalogProducts } from "@/hooks/admin/useCatalogProducts"
import type { ICategory } from "@/types/admin/category"
import type { IProduct } from "@/types/admin/product"
import type { TCatalogDialog } from "@/types/admin/catalogDialog"

const ProductCatalog = ({ menuId }: { menuId: string }): ReactElement => {
  const t = useTranslations("Admin")
  const {
    company,
    catalogs,
    pagination,
    loading,
    appending,
    errors,
    loadMenu,
    cancelAppend,
    pending,
    pendingMutation,
    locationsByMenu,
  } = useCompany()

  const { location } = useCompanyScope()
  const canEdit = company.role === "owner"
  const catalog = catalogs[menuId]
  const data = useCatalogProducts({
    menuId,
    catalog,
    pagination: pagination[menuId],
    command: pendingMutation?.menuId === menuId ? pendingMutation : null,
    locationId: location?.id,
    locations: locationsByMenu[menuId] ?? [],
  })

  const { products, categories, category, visibleProducts, filtered } = data

  const loadingMore = filtered ? data.loadingFilteredPage : Boolean(appending[menuId])
  const loadingCatalog = loading[menuId] && !appending[menuId]
  const error = errors[menuId]
  const appendError = error?.source === "append" ? error.code : undefined
  const pageError = filtered ? data.pageError : appendError
  const canLoadMore = (data.hasMore || pageError) && error?.source !== "read"
  const mustReload = ["apiSavedReload", "apiMutationUncertain"].includes(error?.code ?? "")

  const started = useRef(false)
  const [dialog, setDialog] = useState<TCatalogDialog | null>(null)
  useEffect(() => {
    if (!pending && !started.current) {
      started.current = true
      void loadMenu(menuId)
    }
  }, [pending, loadMenu, menuId])

  const title =
    category === "all"
      ? t("allProducts")
      : (categories.find((item) => item.id === category)?.name ?? "")

  const searchProducts = (value: string): void => {
    cancelAppend(menuId)
    data.changeQuery(value)
  }

  const openProduct = (product: IProduct): void => {
    cancelAppend(menuId)
    setDialog({ kind: "product", product, editing: false })
  }

  const editProduct = (product: IProduct | "new"): void => {
    cancelAppend(menuId)
    setDialog({ kind: "product", product: product === "new" ? undefined : product, editing: true })
  }

  const editCategory = (category: ICategory | "new"): void => {
    cancelAppend(menuId)
    setDialog({ kind: "category", category: category === "new" ? undefined : category })
  }

  const changeCategory = (value: string): void => {
    cancelAppend(menuId)
    data.selectCategory(value)
    window.scrollTo({ top: 0, behavior: "instant" })
  }

  return (
    <Toast.Provider limit={3}>
      <div className="space-y-5">
        <CatalogFeedback menuId={menuId} />
        {!catalog && (loading[menuId] || !error) && <ProductCatalogSkeleton />}
        {catalog && (
          <div
            className="grid items-start gap-4 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-6"
            aria-busy={pending}
          >
            <CategoryFilter
              products={products}
              countsReady={!pagination[menuId]?.hasMore}
              categories={categories}
              selected={category}
              pendingId={data.pendingCategoryId}
              pending={pending}
              onSelect={changeCategory}
              onEdit={canEdit ? editCategory : undefined}
              onAdd={canEdit ? () => editCategory("new") : undefined}
            />
            <section className="min-w-0 space-y-4">
              <ProductCatalogToolbar
                title={title}
                count={data.resultsReady ? visibleProducts.length : undefined}
                query={data.draftQuery}
                reloading={loadingCatalog}
                reloadDisabled={pending || loadingMore}
                addDisabled={pending || categories.length === 0}
                onSearch={searchProducts}
                onReload={() => void loadMenu(menuId)}
                onAdd={canEdit ? () => editProduct("new") : undefined}
              />
              {canEdit && categories.length === 0 && <p>{t("createCategoryFirst")}</p>}
              <ProductResults
                products={visibleProducts}
                categories={categories}
                location={data.location}
                loading={data.loadingResults}
                searching={data.searching}
                empty={data.resultsReady && visibleProducts.length === 0}
                onOpen={openProduct}
                pendingId={data.pendingProductId}
                onEdit={canEdit ? editProduct : undefined}
              />
              {canLoadMore && (
                <ProductLoadMore
                  disabled={
                    pending ||
                    mustReload ||
                    Boolean(dialog) ||
                    loadingCatalog ||
                    data.refreshingResults
                  }
                  loading={loadingMore}
                  errorCode={pageError}
                  onMore={filtered ? data.loadMoreFiltered : () => void loadMenu(menuId, true)}
                />
              )}
            </section>
            <CatalogDialogs
              menuId={menuId}
              products={products}
              visibleProducts={visibleProducts}
              categories={categories}
              locations={data.locations}
              groups={data.groups}
              canEdit={canEdit}
              pendingProductId={data.pendingProductId}
              dialog={dialog}
              setDialog={setDialog}
            />
          </div>
        )}
      </div>
      <CatalogToastViewport />
    </Toast.Provider>
  )
}

export default ProductCatalog
