"use client"

import type { ComponentProps, ReactElement, ReactNode } from "react"
import { useSearchParams } from "next/navigation"

import { useOptionalCatalog } from "@/hooks/useOptionalCatalog"
import { Link, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"
import { getPlaceHref } from "@/lib/navigation/getPlaceHref"

interface IProps extends Pick<ComponentProps<typeof Link>, "onClick" | "aria-disabled"> {
  href: string
  className?: string
  children: ReactNode
  highlightActive?: boolean
  placeId?: string
}

const PlaceLink = ({
  href,
  className,
  children,
  highlightActive = false,
  placeId,
  ...props
}: IProps): ReactElement => {
  const catalog = useOptionalCatalog()
  const requestedPlace = useSearchParams().get("place")
  const pathname = usePathname()

  const active = highlightActive && pathname === href

  return (
    <Link
      {...props}
      href={getPlaceHref(href, requestedPlace, catalog?.places ?? [], placeId)}
      aria-current={active ? "page" : undefined}
      className={cn(className, active && "font-semibold text-primary underline underline-offset-4")}
    >
      {children}
    </Link>
  )
}

export default PlaceLink
