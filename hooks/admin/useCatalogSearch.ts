"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { ApiError } from "@/api/admin/apiError"
import { requestCatalogSearch } from "@/api/client/admin/requestCatalog"
import { useCompany } from "@/hooks/admin/useCompany"
import type { IAdminCategory, IAdminMenuItem } from "@/types/admin/api/catalog"
import type { TAdminItemPage } from "@/types/admin/api/backend"
import type { TLocale } from "@/types/locale"

interface IOptions {
  menuId: string
  query: string
  category: string
  locale: TLocale
  catalogCategories?: IAdminCategory[]
}

interface IState {
  key: string
  items: IAdminMenuItem[]
  pagination?: TAdminItemPage["pagination"]
  sourceCategories?: IAdminCategory[]
  loading: boolean
  appending: boolean
  error?: string
}

interface IReturn {
  result: IState | null
  loadMore: () => void
}

export const useCatalogSearch = ({
  menuId,
  query,
  category,
  locale,
  catalogCategories,
}: IOptions): IReturn => {
  const { loadMenu } = useCompany()
  const [result, setResult] = useState<IState | null>(null)
  const request = useRef<AbortController | null>(null)
  const key = JSON.stringify([menuId, query, category, locale])
  const current = result?.key === key ? result : null
  const enabled = Boolean(query || category !== "all") && Boolean(catalogCategories)

  const load = async (append: boolean): Promise<void> => {
    if (!enabled || request.current || (append && !current?.pagination?.hasMore)) {
      return
    }

    const controller = new AbortController()
    request.current = controller
    const previous = current?.pagination
    const start = append && previous ? previous.offset + previous.limit : 0
    const end = append ? start : (previous?.offset ?? 0)
    const last = {
      key,
      items: current?.items ?? [],
      pagination: previous,
      sourceCategories: current?.sourceCategories,
      loading: true,
      appending: append,
    }

    setResult(last)

    try {
      const items = new Map((append ? last.items : []).map((item) => [item.id, item]))
      let pagination = previous

      for (let offset = start; offset <= end; offset += ADMIN_ITEM_BATCH_SIZE) {
        const page = await requestCatalogSearch(
          menuId,
          query,
          locale,
          category,
          offset,
          controller.signal
        )

        if (controller.signal.aborted) {
          return
        }

        for (const item of page.items) {
          items.set(item.id, item)
        }

        pagination = page.pagination

        if (!pagination.hasMore) {
          break
        }
      }

      setResult({
        key,
        items: [...items.values()],
        pagination,
        sourceCategories: catalogCategories,
        loading: false,
        appending: false,
      })
    } catch (error) {
      if (!controller.signal.aborted) {
        setResult({
          ...last,
          loading: false,
          error: error instanceof ApiError ? error.code : "apiUnavailable",
        })

        if (error instanceof ApiError && [401, 403].includes(error.status)) {
          void loadMenu(menuId)
        }
      }
    } finally {
      if (request.current === controller) {
        request.current = null
      }
    }
  }

  const refresh = useEffectEvent((): void => {
    void load(false)
  })

  useEffect(() => {
    if (!enabled) {
      return
    }

    const frame = requestAnimationFrame(() => refresh())

    return () => {
      cancelAnimationFrame(frame)
      request.current?.abort()
      request.current = null
    }
  }, [catalogCategories, enabled, key])

  return {
    result: enabled ? current : null,
    loadMore: () => void load(current?.error ? current.appending : Boolean(current?.pagination)),
  }
}
