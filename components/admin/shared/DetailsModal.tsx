"use client"

import { useLayoutEffect, useRef } from "react"
import type { ReactElement, ReactNode } from "react"
import { useTranslations } from "next-intl"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import AdminCloseButton from "@/components/admin/shared/AdminCloseButton"
import { cn } from "@/lib/utils"

interface IProps {
  open: boolean
  onClose: () => void
  onOpenChangeComplete?: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  bodyMode?: "view" | "edit"
  className?: string
}

const DetailsModal = ({
  open,
  onClose,
  onOpenChangeComplete,
  title,
  description,
  children,
  footer,
  bodyMode,
  className,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const body = useRef<HTMLDivElement>(null)
  const previousMode = useRef(bodyMode)

  useLayoutEffect(() => {
    if (body.current && previousMode.current !== bodyMode) {
      body.current.scrollTop = 0
      body.current.focus({ preventScroll: true })
    }

    previousMode.current = bodyMode
  }, [bodyMode])

  const handleOpenChange = (next: boolean): void => {
    if (!next) {
      onClose()
    }
  }

  return (
    <Dialog
      open={open}
      modal={false}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(
          "product-dialog admin-details-dialog z-47 flex flex-col gap-0 overflow-hidden border border-foreground/25 p-0 ring-0 sm:max-w-xl",
          className
        )}
      >
        <div className="relative shrink-0 border-b px-5 py-5 pr-16">
          <DialogTitle className="text-xl font-semibold leading-7">{title}</DialogTitle>
          <DialogDescription className={description ? "mt-1" : "sr-only"}>
            {description ?? title}
          </DialogDescription>
          <DialogClose
            render={
              <AdminCloseButton
                aria-label={t("close")}
                className="absolute top-4 right-4"
              />
            }
          />
        </div>
        <div
          ref={body}
          data-admin-modal-body
          tabIndex={-1}
          className={cn(
            "min-h-0 flex-1 outline-none",
            bodyMode === "edit"
              ? "flex flex-col overflow-hidden"
              : "overflow-y-auto overscroll-contain",
            bodyMode === "view" && "[scrollbar-gutter:stable]"
          )}
        >
          {children}
        </div>
        {footer}
      </DialogContent>
    </Dialog>
  )
}

export default DetailsModal
