"use client"

import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { MapPin } from "lucide-react"

import { useCompanyScope } from "@/hooks/admin/useCompanyScope"

const MenuScope = (): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const { location, menu } = useCompanyScope()

  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
      <p className="flex items-center gap-2">
        <MapPin
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
        {location?.name[locale] ?? t("noLocations")}
        <span className="text-muted-foreground">/</span>
        <span className="font-medium">{menu?.name[locale] ?? t("noAssignedMenu")}</span>
      </p>
    </div>
  )
}

export default MenuScope
