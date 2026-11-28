import { Suspense } from "react"
import type { ReactElement, ReactNode } from "react"

import LanguageSwitcher from "@/components/shared/navigation/LanguageSwitcher"
import ThemeSwitcher from "@/components/shared/theme/ThemeSwitcher"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface IProps {
  children?: ReactNode
  className?: string
}

const HeaderControls = ({ children, className }: IProps): ReactElement => {
  return (
    <div className={cn("flex shrink-0 items-center gap-2 sm:gap-3", className)}>
      <ThemeSwitcher />
      <Suspense fallback={<Skeleton className="size-10" />}>
        <LanguageSwitcher />
      </Suspense>
      {children}
    </div>
  )
}

export default HeaderControls
