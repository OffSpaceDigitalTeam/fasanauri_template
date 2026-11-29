"use client"

import { useMemo } from "react"
import { useLocale } from "next-intl"

import { PENDING_CREATION_ID } from "@/constants/admin/catalogPagination"
import { useCatalogFilters } from "@/hooks/admin/useCatalogFilters"
import { useCatalogSearch } from "@/hooks/admin/useCatalogSearch"
import { applyAvailabilityOverride } from "@/lib/admin/company/applyAvailabilityOverride"
import { previewMenuCatalog } from "@/lib/admin/company/previewMenuCatalog"
import { getFilteredCatalogProducts } from "@/lib/admin/products/getFilteredCatalogProducts"
import { getMenuCatalog } from "@/lib/admin/products/getMenuCatalog"
import type { IAdminLocation, IAdminModifierGroup } from "@/types/admin/api/catalog"
import type {
  TAdminItemPage,
  TBackendLocation,
  TBackendMenu,
  TCatalogMutation,
} from "@/types/admin/api/backend"
import type { IMenuCatalog } from "@/types/admin/menuCatalog"
import type { IProduct } from "@/types/admin/product"

interface IOptions {
  menuId: string
  catalog?: TBackendMenu
  pagination?: TAdminItemPage["pagination"]
  command: TCatalogMutation | null
  locationId?: string
  locations: TBackendLocation[]
}

interface IReturn extends IMenuCatalog, ReturnType<typeof useCatalogFilters> {
  location?: IAdminLocation
  locations: TBackendLocation[]
  groups: IAdminModifierGroup[]
  visibleProducts: IProduct[]
  hasMore: boolean
  filtered: boolean
  searching: boolean
  loadingResults: boolean
  loadingFilteredPage: boolean
  refreshingResults: boolean
  pageError?: string
  resultsReady: boolean
  pendingProductId?: string
  pendingCategoryId?: string
  loadMoreFiltered: () => void
}

export const useCatalogProducts = ({
  menuId,
  catalog,
  pagination,
  command,
  locationId,
  locations,
}: IOptions): IReturn => {
  const locale = useLocale()
  const preview = useMemo(() => catalog && previewMenuCatalog(catalog, command), [catalog, command])
  const { products, categories } = useMemo(
    () => getMenuCatalog(preview?.categories ?? [], locale),
    [preview, locale]
  )

  const filters = useCatalogFilters(categories)
  const { query, category } = filters
  const { result, loadMore } = useCatalogSearch({
    menuId,
    query,
    category,
    locale,
    catalogCategories: catalog?.categories,
  })

  const menuAvailability =
    command?.operation === "menuAvailability"
      ? command.available
      : command?.operation === "updateItem" && command.applyAvailabilityToLocations
        ? command.data.available
        : undefined

  const previewLocations =
    command?.operation === "availability"
      ? applyAvailabilityOverride(locations, command)
      : command && "itemId" in command && command.itemId && menuAvailability !== undefined
        ? applyAvailabilityOverride(locations, {
            locationIds: locations.map(({ id }) => id),
            itemId: command.itemId,
            available: menuAvailability,
          })
        : locations

  const location = previewLocations.find(
    (entry) => entry.id === locationId && entry.menuId === menuId
  )

  const searching = Boolean(query)
  const filtered = searching || category !== "all"
  const hasMore = Boolean((filtered ? result?.pagination : pagination)?.hasMore)
  const visibleProducts = filtered
    ? getFilteredCatalogProducts({
        items: result?.items ?? [],
        products,
        useUpdatedCatalog: result?.sourceCategories !== catalog?.categories,
        command,
        category,
        locale,
        query,
      })
    : products

  const pendingProductId =
    command?.operation === "createItem"
      ? PENDING_CREATION_ID
      : command &&
          "itemId" in command &&
          command.operation !== "menuAvailability" &&
          command.operation !== "updateItem" &&
          (command.operation !== "availability" || command.locationId === locationId)
        ? command.itemId
        : undefined

  const pendingCategoryId =
    command?.operation === "createCategory"
      ? PENDING_CREATION_ID
      : command?.operation === "updateCategory"
        ? command.categoryId
        : undefined

  return {
    ...filters,
    products,
    categories,
    groups: preview?.modifierGroups ?? [],
    location,
    locations: previewLocations,
    visibleProducts,
    hasMore,
    filtered,
    searching,
    loadingResults: filtered && (!result || (result.loading && !result.pagination)),
    loadingFilteredPage: Boolean(result?.loading && result.appending),
    refreshingResults: Boolean(result?.loading && !result.appending),
    pageError: result?.error,
    resultsReady: filtered ? Boolean(result?.pagination && !hasMore && !result.error) : !hasMore,
    pendingProductId,
    pendingCategoryId,
    loadMoreFiltered: loadMore,
  }
}
