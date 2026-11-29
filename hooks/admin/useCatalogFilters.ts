"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"

import { SEARCH_DEBOUNCE_MS } from "@/constants"
import { useSearchDraft } from "@/hooks/useSearchDraft"
import type { ICategory } from "@/types/admin/category"

interface IReturn {
  draftQuery: string
  query: string
  category: string
  changeQuery: (query: string) => void
  selectCategory: (category: string) => void
}

export const useCatalogFilters = (categories: ICategory[]): IReturn => {
  const params = useSearchParams()
  const query = (params.get("search") ?? "").slice(0, 100).trim()
  const requestedCategory = params.get("category")
  const category = categories.find(({ id }) => id === requestedCategory)?.id ?? "all"
  const { value: draftQuery, change: changeQuery, markPublished } = useSearchDraft(query)

  const nextQuery = draftQuery.trim()

  useEffect(() => {
    if (nextQuery === query) {
      return
    }

    const timer = window.setTimeout(() => {
      const url = new URL(window.location.href)

      if (nextQuery) {
        url.searchParams.set("search", nextQuery)
      } else {
        url.searchParams.delete("search")
      }

      markPublished(nextQuery)
      window.history.replaceState(null, "", url)
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [markPublished, nextQuery, query])

  const selectCategory = (value: string): void => {
    const url = new URL(window.location.href)

    if (value === "all") {
      url.searchParams.delete("category")
    } else {
      url.searchParams.set("category", value)
    }

    window.history.replaceState(null, "", url)
  }

  return { draftQuery, query, category, changeQuery, selectCategory }
}
