"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import { Skeleton } from "@/components/ui/skeleton"

const AdminLoading = (): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <div
      role="status"
      aria-label={t("loadingOrders")}
      className="product-skeleton space-y-3 rounded-xl border bg-card p-8"
    >
      <Skeleton className="h-6 w-full max-w-2xl" />
      <Skeleton className="h-8 w-36" />
    </div>
  )
}

export default AdminLoading
