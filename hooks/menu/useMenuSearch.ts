"use client"

import { useEffect, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { useSearchDraft } from "@/hooks/useSearchDraft"
import { createSearchDebouncer } from "@/lib/menu/createSearchDebouncer"
import { updateMenuFilters } from "@/lib/menu/updateMenuFilters"
import type { ChangeEvent, FormEvent } from "react"

interface IUseMenuSearchReturn {
  value: string
  handleChange: (event: ChangeEvent<HTMLInputElement>) => void
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void
  clear: () => void
}

export const useMenuSearch = (): IUseMenuSearchReturn => {
  const params = useSearchParams()
  const committed = params.get("search") ?? ""
  const productOpen = Boolean(params.get("product"))
  const { value, change, markPublished } = useSearchDraft(committed)
  const debouncer = useMemo(
    () =>
      createSearchDebouncer((search) => {
        // keeps the draft on the menu and preserves the dialog history entry while it is open.
        if (new URLSearchParams(window.location.search).get("product")) {
          return
        }

        const query = search.trim()
        markPublished(query)
        updateMenuFilters({ search: query })
      }),
    [markPublished]
  )

  useEffect(() => {
    if (productOpen || value.trim() === committed.trim()) {
      return
    }

    debouncer.schedule(value)

    return debouncer.cancel
  }, [value, committed, productOpen, debouncer])

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    change(event.target.value)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    debouncer.flush(value)
  }

  const clear = (): void => {
    change("")
    debouncer.flush("")
  }

  return { value, handleChange, handleSubmit, clear }
}
