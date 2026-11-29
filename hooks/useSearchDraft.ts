"use client"

import { useCallback, useState } from "react"

interface IDraft {
  source: string
  value: string
  published?: string
}

interface IReturn {
  value: string
  change: (value: string) => void
  markPublished: (query: string) => void
}

export const useSearchDraft = (query: string): IReturn => {
  const [draft, setDraft] = useState<IDraft>({ source: query, value: query })
  const markPublished = useCallback((published: string): void => {
    setDraft((current) => ({ ...current, published }))
  }, [])

  // preserve typing when the router reflects this field's normalized query.
  const value = draft.source === query || draft.published === query ? draft.value : query

  if (draft.source !== query) {
    setDraft({ source: query, value })
  }

  const change = (value: string): void => {
    setDraft((current) => ({ ...current, value }))
  }

  return { value, change, markPublished }
}
