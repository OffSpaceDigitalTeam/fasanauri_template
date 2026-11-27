"use client"

import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import type { ReactElement } from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { pageOverlayStack } from "@/lib/overlay/pageOverlayStack"
import type { TOverlayKind } from "@/types/overlay"

interface IProps extends DialogPrimitive.Root.Props {
  kind: TOverlayKind
  orderKey?: string
}

const hasDialog = (): boolean =>
  pageOverlayStack.getSnapshot().some(({ kind }) => kind === "dialog")

const getServerSnapshot = (): boolean => false

const PageOverlayRoot = ({
  kind,
  orderKey,
  open,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  actionsRef,
  ...props
}: IProps): ReactElement => {
  const id = useId()
  const internalActions = useRef<DialogPrimitive.Root.Actions>(null)
  const actions = actionsRef ?? internalActions
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const visible = open ?? internalOpen
  const dialogOpen = useSyncExternalStore(pageOverlayStack.subscribe, hasDialog, getServerSnapshot)

  useLayoutEffect(() => {
    if (!visible) {
      return
    }

    return pageOverlayStack.register({ id, kind, dismiss: () => actions.current?.close() })
  }, [actions, id, kind, orderKey, visible])

  const handleOpenChange: NonNullable<DialogPrimitive.Root.Props["onOpenChange"]> = (
    nextOpen,
    details
  ) => {
    if (
      details.reason === "escape-key" &&
      (pageOverlayStack.getSnapshot().at(-1)?.id !== id || details.event.defaultPrevented)
    ) {
      details.cancel()
      details.allowPropagation()

      return
    }

    onOpenChange?.(nextOpen, details)

    if (!details.isCanceled && open === undefined) {
      setInternalOpen(nextOpen)
    }
  }

  return (
    <DialogPrimitive.Root
      {...props}
      open={visible}
      modal={kind === "sheet" && dialogOpen ? false : modal}
      onOpenChange={handleOpenChange}
      actionsRef={actions}
      disablePointerDismissal
    />
  )
}

export default PageOverlayRoot
