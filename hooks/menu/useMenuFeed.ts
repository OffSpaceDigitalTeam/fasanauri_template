"use client"

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { getMenuItemPage } from "@/api/client/getMenuItemPage"
import { getMenuProduct } from "@/api/adapters/getMenuProduct"
import { MENU_ITEMS_PER_BATCH } from "@/constants/menu/pagination"
import type { IInitialMenuData, IProductSummary } from "@/types/menu/menu"

interface IState {
  search: string
  products: IProductSummary[]
  offset: number
  hasMore: boolean
  loading: boolean
  failed: boolean
}

const getInitialFeed = (initial: IInitialMenuData, category: string, search: string): IState => {
  const needsFirstPage = Boolean(category || search)

  return {
    search,
    products: needsFirstPage ? [] : initial.products,
    offset: needsFirstPage ? 0 : initial.pagination.offset + initial.pagination.limit,
    hasMore: needsFirstPage || initial.pagination.hasMore,
    loading: needsFirstPage,
    failed: false,
  }
}

export const useMenuFeed = (
  initial: IInitialMenuData,
  locationId: string,
  category: string,
  enabled: boolean,
  search = ""
): IState & { loadMore: () => void } => {
  const locale = useLocale()
  const request = useRef<AbortController | null>(null)
  const [result, setState] = useState<IState>(() => getInitialFeed(initial, category, search))
  const state = result.search === search ? result : getInitialFeed(initial, category, search)

  const loadMore = useCallback((): void => {
    if (!enabled || !state.hasMore || request.current) {
      return
    }

    const controller = new AbortController()
    request.current = controller

    setState({ ...state, loading: true, failed: false })
    const load = async (): Promise<void> => {
      try {
        const page = await getMenuItemPage(
          locationId,
          locale,
          state.offset,
          category,
          controller.signal,
          search
        )

        if (controller.signal.aborted) {
          return
        }

        if (
          page.locationId !== locationId ||
          page.locale !== locale ||
          page.menuId !== initial.menuId ||
          page.pagination.limit !== MENU_ITEMS_PER_BATCH ||
          page.pagination.offset !== state.offset ||
          page.items.some((item) =>
            category
              ? item.categoryId !== category
              : !initial.categories.some(({ id }) => id === item.categoryId)
          )
        ) {
          throw new Error("Menu scope changed")
        }

        const products = new Map(state.products.map((product) => [product.id, product]))

        for (const item of page.items) {
          products.set(item.id, getMenuProduct(item, locationId, locale))
        }

        setState({
          search,
          products: [...products.values()],
          offset: page.pagination.offset + page.pagination.limit,
          hasMore: page.pagination.hasMore,
          loading: false,
          failed: false,
        })
      } catch {
        if (!controller.signal.aborted) {
          setState({ ...state, loading: false, failed: true })
        }
      } finally {
        if (request.current === controller) {
          request.current = null
        }
      }
    }

    void load()
  }, [category, enabled, initial.categories, initial.menuId, locale, locationId, search, state])

  const startFirstPage = useEffectEvent(() => {
    if ((category || search) && enabled && state.offset === 0 && !state.failed) {
      loadMore()
    }
  })

  useEffect(
    () => () => {
      request.current?.abort()
      request.current = null
    },
    [category, search]
  )

  useEffect(() => {
    startFirstPage()
  }, [category, enabled, search])

  return { ...state, loadMore }
}
