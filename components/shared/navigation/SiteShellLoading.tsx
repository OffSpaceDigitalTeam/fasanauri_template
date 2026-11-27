import type { ReactElement } from "react"
import { Skeleton } from "@/components/ui/skeleton"

const SiteShellLoading = (): ReactElement => {
  return (
    <header
      aria-hidden="true"
      className="h-18 border-b bg-background"
    >
      <div className="site-container flex h-full items-center justify-between gap-3">
        <Skeleton className="h-8 w-36" />
        <div className="flex shrink-0 items-center gap-3">
          <Skeleton className="size-10" />
          <Skeleton className="size-10" />
          <Skeleton className="size-10" />
        </div>
      </div>
    </header>
  )
}

export default SiteShellLoading
