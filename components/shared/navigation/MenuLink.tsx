"use client"

import { useSelectedPlace } from "@/hooks/places/useSelectedPlace"
import { useSearchParams } from "next/navigation"
import BrandLogo from "@/components/shared/navigation/BrandLogo"
import { Link, usePathname } from "@/i18n/navigation"
import type { ReactElement, ReactNode } from "react"

interface IProps {
  children: ReactNode
  className?: string
}

const MenuLink = ({ children, className }: IProps): ReactElement => {
  const place = useSelectedPlace()
  const params = useSearchParams()
  const pathname = usePathname()
  const href =
    pathname === "/" && params.get("product")
      ? `/?${params}`
      : { pathname: "/", query: { place: place.id } }

  return (
    <Link
      href={href}
      className={className}
    >
      <BrandLogo className="size-8 shrink-0 text-foreground sm:size-10" />
      <span className="flex min-w-0 flex-col">
        {children}
        <span className="truncate text-xs font-normal tracking-normal text-muted-foreground sm:hidden">
          {place.name}
        </span>
      </span>
    </Link>
  )
}

export default MenuLink
