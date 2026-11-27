import { Suspense } from "react"
import type { ReactElement } from "react"
import { ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"

import PlaceLink from "@/components/shared/navigation/PlaceLink"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

interface IProps {
  current: string
  placeId?: string
  overImage?: boolean
}

const PageBreadcrumbs = ({ current, placeId, overImage = false }: IProps): ReactElement => {
  const t = useTranslations("Common")
  const footer = useTranslations("Footer")
  const linkClass = "rounded-sm underline-offset-4 hover:underline focus-visible:outline-2"

  return (
    <nav
      aria-label={t("breadcrumb")}
      className={cn(
        "w-fit max-w-full text-sm",
        overImage
          ? "rounded-md bg-image-overlay/70 px-3 py-2 text-image-foreground"
          : "text-muted-foreground"
      )}
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li>
          <Suspense
            fallback={
              <Link
                href="/"
                className={linkClass}
              >
                {footer("home")}
              </Link>
            }
          >
            <PlaceLink
              href="/"
              placeId={placeId}
              className={linkClass}
            >
              {footer("home")}
            </PlaceLink>
          </Suspense>
        </li>
        <li className="flex min-w-0 items-center gap-2">
          <ChevronRight
            className="size-3.5 shrink-0"
            aria-hidden
          />
          <span
            aria-current="page"
            className={cn("font-medium", !overImage && "text-foreground")}
          >
            {current}
          </span>
        </li>
      </ol>
    </nav>
  )
}

export default PageBreadcrumbs
