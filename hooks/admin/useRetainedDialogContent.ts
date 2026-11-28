"use client"

import { useState } from "react"

export const useRetainedDialogContent = <T>(
  content: T | null
): readonly [T | null, (open: boolean) => void] => {
  const [previous, setPrevious] = useState(content)

  if (content !== null && content !== previous) {
    setPrevious(content)
  }

  const onOpenChangeComplete = (open: boolean): void => {
    if (!open) {
      setPrevious(null)
    }
  }

  return [content ?? previous, onOpenChangeComplete]
}
