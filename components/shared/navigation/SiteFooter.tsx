import type { ReactElement } from "react"
import { Suspense } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { SITE_LINKS } from "@/constants"
import BrandLogo from "@/components/shared/navigation/BrandLogo"
import FooterFacebookLink from "@/components/shared/navigation/FooterFacebookLink"
import PlaceLink from "@/components/shared/navigation/PlaceLink"

const footerLinkClass =
  "underline decoration-transparent underline-offset-[0.25em] transition-[text-decoration-color] duration-200 ease-[ease] focus-visible:decoration-current motion-reduce:transition-none [&:hover]:decoration-current"

const brandLinkClass =
  "flex w-fit items-center gap-2 rounded-sm text-foreground focus-visible:outline-2"

const SiteFooter = (): ReactElement => {
  const t = useTranslations("Footer")
  const brand = (
    <>
      <BrandLogo className="size-8 shrink-0" />
      {t("brand")}
    </>
  )

  return (
    <footer className="shrink-0 border-t bg-menu-panel/97 dark:bg-menu-panel">
      <div className="site-container flex min-h-40 flex-col justify-between gap-8 py-10 text-sm leading-7 text-muted-foreground sm:min-h-48 sm:py-12">
        <Suspense
          fallback={
            <Link
              href="/"
              className={brandLinkClass}
            >
              {brand}
            </Link>
          }
        >
          <PlaceLink
            href="/"
            className={brandLinkClass}
          >
            {brand}
          </PlaceLink>
        </Suspense>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <nav
            aria-label={t("navigation")}
            className="flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            {SITE_LINKS.map(({ href, key }) => (
              <Suspense
                key={key}
                fallback={
                  <Link
                    href={href}
                    className={footerLinkClass}
                  >
                    {t(key)}
                  </Link>
                }
              >
                <PlaceLink
                  key={key}
                  href={href}
                  highlightActive
                  className={`${footerLinkClass} rounded-sm hover:text-foreground focus-visible:outline-2`}
                >
                  {t(key)}
                </PlaceLink>
              </Suspense>
            ))}
          </nav>
          <FooterFacebookLink />
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
