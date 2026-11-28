"use client"

import type { ReactElement } from "react"
import { Toast } from "@base-ui/react/toast"
import { Check, CircleAlert, ImageOff, LoaderCircle } from "lucide-react"
import { useTranslations } from "next-intl"

import CatalogImageToastProgress from "@/components/admin/catalog/CatalogImageToastProgress"
import AdminCloseButton from "@/components/admin/shared/AdminCloseButton"
import { cn } from "@/lib/utils"

const CatalogToastViewport = (): ReactElement => {
  const t = useTranslations("Admin")
  const { toasts } = Toast.useToastManager()

  return (
    <Toast.Portal>
      <Toast.Viewport
        data-catalog-toast-viewport
        className="pointer-events-none fixed right-4 bottom-4 z-60 flex w-[min(356px,calc(100vw-2rem))] flex-col items-end gap-3 motion-safe:transition-[right,width] motion-safe:duration-(--drawer-motion-duration) motion-safe:ease-(--drawer-motion-easing) sm:right-8 sm:bottom-8"
      >
        {toasts.map((toast) => {
          const imageError = toast.type === "image"
          const saving = toast.type === "loading"
          const saved = toast.type === "success"
          const failed = !saving && !saved
          const closing = toast.transitionStatus === "ending"
          const canReview = Boolean(toast.actionProps?.onClick)
          const Icon = saving ? LoaderCircle : saved ? Check : imageError ? ImageOff : CircleAlert
          const message = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-md",
                  failed ? "bg-destructive/10 text-destructive" : "bg-muted text-foreground"
                )}
              >
                <Icon className={cn("size-4", saving && "motion-safe:animate-spin")} />
              </span>
              <span className="min-w-0 space-y-0.5 wrap-anywhere">
                <Toast.Title
                  render={<span />}
                  className={cn("block text-sm font-medium", failed && "text-destructive")}
                />
                {toast.description && (
                  <Toast.Description
                    render={<span />}
                    className="block text-xs leading-4 text-muted-foreground"
                  />
                )}
                {canReview && (
                  <span className="block text-xs font-medium">{t("reopenCatalogDialog")}</span>
                )}
              </span>
            </>
          )

          const layout = "flex w-full items-center gap-2 rounded-lg px-3 py-2 pr-12 text-left"

          return (
            <Toast.Root
              key={toast.id}
              toast={toast}
              className={cn(
                "notification-slide-in relative w-full max-w-84 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg transition-opacity duration-200 data-ending-style:opacity-0 data-limited:hidden data-starting-style:opacity-0 motion-reduce:transition-none",
                failed && "border-destructive/50",
                canReview && !closing && "pointer-events-auto"
              )}
            >
              {canReview ? (
                <Toast.Action
                  className={`${layout} cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring`}
                >
                  {message}
                </Toast.Action>
              ) : (
                <div className={layout}>{message}</div>
              )}
              <Toast.Close
                render={
                  <AdminCloseButton
                    aria-label={t("close")}
                    className={cn("absolute top-2.5 right-2.5", !closing && "pointer-events-auto")}
                  />
                }
              />
              {imageError && (
                <CatalogImageToastProgress
                  key={toast.updateKey}
                  toastId={toast.id}
                />
              )}
            </Toast.Root>
          )
        })}
      </Toast.Viewport>
    </Toast.Portal>
  )
}

export default CatalogToastViewport
