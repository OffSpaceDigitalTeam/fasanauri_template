import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import { Skeleton } from "@/components/ui/skeleton"

const AboutPlaceLoading = (): ReactElement => {
  const t = useTranslations("Places")

  return (
    <main
      id="main-content"
      aria-busy="true"
      aria-label={t("loading")}
    >
      <div className="relative">
        <Skeleton className="h-[71.5svh] min-h-88 w-full rounded-none" />
        <div className="site-container absolute inset-x-0 top-0 max-w-[1440px] pt-4 sm:pt-6">
          <Skeleton className="h-9 w-36" />
        </div>
      </div>
      <div className="site-container max-w-[1440px] grid gap-12 py-12 md:grid-cols-2">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </main>
  )
}

export default AboutPlaceLoading
