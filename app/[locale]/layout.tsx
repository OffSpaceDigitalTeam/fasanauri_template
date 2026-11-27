import type { ReactElement } from "react"
import type { Metadata, Viewport } from "next"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { locale as getLocale } from "next/root-params"

import "@/app/globals.css"
import SiteHeader from "@/components/shared/navigation/SiteHeader"
import SiteFooter from "@/components/shared/navigation/SiteFooter"
import AppIntlProvider from "@/components/shared/AppIntlProvider"
import PageBackdrop from "@/components/shared/PageBackdrop"
import ThemeProvider from "@/components/shared/theme/ThemeProvider"
import CartRuntime from "@/components/features/cart/CartRuntime"
import CatalogLayout from "@/components/shared/catalog/CatalogLayout"
import { Suspense } from "react"
import SiteShellLoading from "@/components/shared/navigation/SiteShellLoading"
import { Toaster } from "@/components/ui/sonner"
import { routing } from "@/i18n/routing"
import { cn } from "@/lib/utils"
import { inter, notoSansGeorgian } from "@/lib/fonts"
import type { TLocale } from "@/types/locale"
import { PWA_THEME_COLORS } from "@/constants"

export const viewport: Viewport = {
  themeColor: PWA_THEME_COLORS.light,
}

export function generateStaticParams(): { locale: TLocale }[] {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: "Metadata" })
  const common = await getTranslations({ locale, namespace: "Common" })

  return {
    title: t("title"),
    description: t("description"),
    applicationName: common("brand"),
    manifest: `/${locale}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: common("brand"), statusBarStyle: "default" },
    icons: { icon: "/icon.svg", apple: "/icons/apple-touch-icon.png" },
  }
}

const LocaleLayout = async ({ children }: LayoutProps<"/[locale]">): Promise<ReactElement> => {
  const locale = await getLocale()

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: "Common" })

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn(inter.variable, notoSansGeorgian.variable)}
    >
      {/* tolerates attributes added by browser extensions before hydration. */}
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col font-sans antialiased"
      >
        <AppIntlProvider locale={locale}>
          <PageBackdrop />
          <ThemeProvider>
            <CatalogLayout>
              <Suspense>
                <CartRuntime />
              </Suspense>
              <div className="flex min-h-svh flex-col">
                <Suspense fallback={<SiteShellLoading />}>
                  <SiteHeader />
                </Suspense>
                {children}
              </div>
              <SiteFooter />
              <Toaster
                position="bottom-right"
                offset={32}
                mobileOffset={16}
                gap={12}
                containerAriaLabel={t("notifications")}
              />
            </CatalogLayout>
          </ThemeProvider>
        </AppIntlProvider>
      </body>
    </html>
  )
}

export default LocaleLayout
