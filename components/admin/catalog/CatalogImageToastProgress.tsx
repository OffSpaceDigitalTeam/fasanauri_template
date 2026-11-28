"use client"

import { useEffect } from "react"
import type { ReactElement } from "react"
import { Toast } from "@base-ui/react/toast"
import { IMAGE_UPLOAD_NOTICE_DURATION } from "@/constants/admin/catalogFeedback"
const CatalogImageToastProgress = ({ toastId }: { toastId: string }): ReactElement => {
  const { close } = Toast.useToastManager()
  useEffect(() => {
    // keeps the notice on a fixed deadline even when the toast viewport is hovered.
    const timer = window.setTimeout(() => close(toastId), IMAGE_UPLOAD_NOTICE_DURATION)

    return () => window.clearTimeout(timer)
  }, [close, toastId])

  return (
    <div
      aria-hidden="true"
      className="h-0.5 bg-destructive/15"
    >
      <span
        className="block h-full origin-left bg-destructive/80 motion-safe:animate-[catalog-toast-time-left_linear_both]"
        style={{ animationDuration: `${IMAGE_UPLOAD_NOTICE_DURATION}ms` }}
      />
    </div>
  )
}

export default CatalogImageToastProgress
