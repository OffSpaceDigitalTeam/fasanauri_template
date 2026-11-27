import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import { Skeleton } from "@/components/ui/skeleton"

const LegalLoading = (): ReactElement => {
  const t = useTranslations("Information")

  return (
    <main
      id="main-content"
      aria-busy="true"
      aria-label={t("loading")}
      className="site-container py-10"
    >
      <Skeleton className="mb-6 h-5 w-48 max-w-full" />
      <div className="grid gap-8 md:grid-cols-[12rem_minmax(0,1fr)]">
        <div className="space-y-5">
          <Skeleton className="mb-6 h-8 w-48 max-w-full" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      </div>
    </main>
  )
}

export default LegalLoading
