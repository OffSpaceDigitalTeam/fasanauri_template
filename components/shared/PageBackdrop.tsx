"use client"

import { useSyncExternalStore } from "react"
import type { ReactElement } from "react"

import { pageOverlayStack } from "@/lib/overlay/pageOverlayStack"
import type { IPageOverlay } from "@/types/overlay"

const empty: readonly IPageOverlay[] = []
const getServerSnapshot = (): readonly IPageOverlay[] => empty

const PageBackdrop = (): ReactElement | null => {
  const overlays = useSyncExternalStore(
    pageOverlayStack.subscribe,
    pageOverlayStack.getSnapshot,
    getServerSnapshot
  )

  const latest = overlays.at(-1)

  if (!latest) {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className="page-backdrop"
      data-top-overlay={latest.kind}
      data-sheet-open={overlays.some(({ kind }) => kind === "sheet") || undefined}
      onClick={pageOverlayStack.dismissLatest}
    />
  )
}

export default PageBackdrop
