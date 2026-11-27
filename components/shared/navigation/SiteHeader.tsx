"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { useOptionalCatalog } from "@/hooks/useOptionalCatalog"
import BrandLogo from "@/components/shared/navigation/BrandLogo"
import PlaceLink from "@/components/shared/navigation/PlaceLink"
import { Suspense } from "react"

import CartButton from "@/components/features/cart/CartButton"
import PlaceSwitcher from "@/components/features/places/selection/PlaceSwitcher"
import LanguageSwitcher from "@/components/shared/navigation/LanguageSwitcher"
import MenuLink from "@/components/shared/navigation/MenuLink"
import ThemeSwitcher from "@/components/shared/theme/ThemeSwitcher"
import { Skeleton } from "@/components/ui/skeleton"

const BRAND_CLASS_NAME =
  "flex min-w-0 items-center gap-2 text-base font-semibold tracking-tight sm:text-xl"

const SiteHeader = (): ReactElement => {
  const t = useTranslations("Common")
  const catalog = useOptionalCatalog()
  const name = catalog?.restaurant.displayName ?? t("brand")
  const brand = (
    <>
      <BrandLogo className="size-8 shrink-0 text-foreground sm:size-10" />
      <span className="truncate">{name}</span>
    </>
  )

  return (
    <header className="sticky top-0 z-45 h-(--site-header-height) shrink-0 border-b bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        {t("skipToContent")}
      </a>
      <div className="site-container flex h-full px-3 sm:px-8 xl:px-12 items-center justify-between gap-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-4 sm:gap-7">
          <Suspense fallback={<span className={BRAND_CLASS_NAME}>{brand}</span>}>
            {catalog ? (
              <MenuLink className={BRAND_CLASS_NAME}>
                <span className="truncate">{name}</span>
              </MenuLink>
            ) : (
              <PlaceLink
                href="/"
                className={BRAND_CLASS_NAME}
              >
                {brand}
              </PlaceLink>
            )}
          </Suspense>
          {catalog && catalog.places.length > 1 && (
            <Suspense fallback={<Skeleton className="h-10 w-10 sm:w-44" />}>
              <PlaceSwitcher />
            </Suspense>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeSwitcher />
          <Suspense fallback={<Skeleton className="size-10" />}>
            <LanguageSwitcher />
          </Suspense>
          {catalog && <CartButton />}
        </div>
      </div>
    </header>
  )
}

export default SiteHeader
