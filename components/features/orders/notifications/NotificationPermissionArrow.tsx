"use client"

import type { ReactElement } from "react"
import { createPortal } from "react-dom"
import { useTranslations } from "next-intl"

import { NOTIFICATION_BROWSER_GUIDES } from "@/constants"
import { getNotificationBrowser } from "@/lib/notifications/getNotificationBrowser"

const NotificationPermissionArrow = (): ReactElement | null => {
  const t = useTranslations("PendingOrders")

  if (typeof document === "undefined") {
    return null
  }

  const browser = getNotificationBrowser(navigator.userAgent)
  const guide = NOTIFICATION_BROWSER_GUIDES[browser]

  // browser controls sit outside the document, so the short pointer faces the viewport edge.
  return createPortal(
    <div
      aria-hidden="true"
      data-slot="notification-permission-arrow"
      className="pointer-events-none fixed top-5 left-12 z-80 w-[min(17.5rem,calc(100vw-4rem))] text-foreground sm:left-20"
    >
      <svg
        viewBox="0 0 40 48"
        className="absolute -top-4 -left-8 h-12 w-10"
        fill="none"
      >
        <path
          d="M 36 42 Q 12 30 14 6 M 8 14 L 14 6 L 20 14"
          stroke="var(--popover)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 36 42 Q 12 30 14 6 M 8 14 L 14 6 L 20 14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="relative rounded-lg border bg-popover p-3 text-xs leading-5 text-popover-foreground shadow-lg">
        {t(guide.first)}
      </p>
    </div>,
    document.body
  )
}

export default NotificationPermissionArrow
