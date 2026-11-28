"use client"

import type { ReactElement } from "react"
import { Store } from "lucide-react"
import { useTranslations } from "next-intl"

import { buttonVariants } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

const StorefrontButton = (): ReactElement => {
  const t = useTranslations("Admin")
  const { location } = useCompanyScope()
  const label = t("backToStorefront")

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={{ pathname: "/", query: location ? { place: location.id } : {} }}
            aria-label={label}
            className={cn(buttonVariants({ variant: "outline" }), "size-10 px-0 md:w-auto md:px-3")}
          />
        }
      >
        <Store
          aria-hidden="true"
          className="md:hidden"
        />
        <span className="hidden md:inline">{label}</span>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        className="md:hidden"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

export default StorefrontButton
