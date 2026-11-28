"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"

import type { ICategory } from "@/types/admin/category"

interface IReturn {
  draftQuery: string
  query: string
  category: string
  changeQuery: (query: string) => void
  selectCategory: (category: string) => void
}

const SEARCH_DEBOUNCE_MS = 500

export const useCatalogFilters = (categories: ICategory[]): IReturn => {
  const params = useSearchParams()
  const query = (params.get("search") ?? "").slice(0, 100).trim()
  const requestedCategory = params.get("category")
  const category = categories.find(({ id }) => id === requestedCategory)?.id ?? "all"
  const [draft, setDraft] = useState({ source: query, value: query })

  if (draft.source !== query) {
    setDraft({ source: query, value: query })
  }

  const draftQuery = draft.source === query ? draft.value : query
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

      window.history.replaceState(null, "", url)
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [nextQuery, query])

  const changeQuery = (value: string): void => setDraft({ source: query, value })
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
