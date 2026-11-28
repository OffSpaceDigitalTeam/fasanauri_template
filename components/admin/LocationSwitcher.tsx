"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Check, ChevronDown, MapPin } from "lucide-react"
import CardImage from "@/components/shared/media/CardImage"
import SheetDismiss from "@/components/admin/shared/SheetDismiss"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Link, usePathname } from "@/i18n/adminNavigation"
import { useCompany } from "@/hooks/admin/useCompany"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"
import { cn } from "@/lib/utils"

const LocationSwitcher = (): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const pathname = usePathname()
  const { company } = useCompany()
  const { location } = useCompanyScope()
  const [open, setOpen] = useState(false)

  const close = (): void => {
    setOpen(false)
  }

  if (!location) {
    return <span className="text-sm text-muted-foreground">{t("noLocations")}</span>
  }

  if (company.locations.length === 1) {
    return (
      <span className="hidden min-w-0 items-center gap-2 text-sm text-muted-foreground sm:inline-flex">
        <MapPin
          aria-hidden="true"
          className="size-5 shrink-0"
        />
        <span className="truncate">{location.name[locale]}</span>
      </span>
    )
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger
        render={
          <Button
            variant="outline"
            aria-label={`${t("chooseLocation")}: ${location.name[locale]}`}
            className="h-10 w-10 gap-2 px-0 sm:w-auto sm:max-w-56 sm:px-3"
          />
        }
      >
        <MapPin
          aria-hidden="true"
          className="size-5 shrink-0"
        />
        <span className="hidden truncate sm:inline">{location.name[locale]}</span>
        <ChevronDown
          aria-hidden="true"
          className="hidden size-3 text-muted-foreground sm:block"
        />
      </SheetTrigger>
      <SheetContent
        side="left"
        className="duration-(--drawer-motion-duration) ease-(--drawer-motion-easing) data-[side=left]:w-full data-[side=left]:sm:max-w-md"
        showCloseButton={false}
      >
        <SheetDismiss />
        <SheetHeader className="border-b px-5 py-6 pr-14">
          <SheetTitle>{t("chooseLocation")}</SheetTitle>
          <SheetDescription>{t("locationDescription")}</SheetDescription>
        </SheetHeader>
        <nav
          aria-label={t("locations")}
          className="min-h-0 space-y-4 overflow-y-auto p-4"
        >
          {company.locations.map((item) => (
            <Link
              key={item.id}
              href={`${pathname}?place=${item.id}`}
              onClick={close}
              aria-current={item.id === location.id ? "true" : undefined}
              className={cn(
                "group/card block overflow-hidden rounded-xl border bg-card text-card-foreground transition-colors hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-ring",
                item.id === location.id && "border-primary bg-primary text-primary-foreground"
              )}
            >
              <div className="relative h-36 overflow-hidden bg-muted">
                {item.imageURL ? (
                  <CardImage
                    imageURL={item.imageURL}
                    alt={item.name[locale]}
                    sizes="(max-width: 639px) calc(100vw - 48px), 400px"
                  />
                ) : (
                  <MapPin
                    aria-hidden="true"
                    className="absolute top-1/2 left-1/2 size-8 -translate-1/2 text-muted-foreground"
                  />
                )}
              </div>
              <span className="flex min-h-14 items-center gap-3 px-4 py-3">
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-medium">{item.name[locale]}</span>
                </span>
                {item.id === location.id && (
                  <Check
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                )}
              </span>
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

export default LocationSwitcher
