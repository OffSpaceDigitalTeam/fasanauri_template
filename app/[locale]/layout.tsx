import type { ReactElement } from "react"
import type { Viewport } from "next"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { locale as getLocale } from "next/root-params"

import "@/app/globals.css"
import AppIntlProvider from "@/components/shared/AppIntlProvider"
import PageBackdrop from "@/components/shared/PageBackdrop"
import ThemeProvider from "@/components/shared/theme/ThemeProvider"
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
            {children}
            <Toaster
              position="bottom-right"
              offset={32}
              mobileOffset={16}
              gap={12}
              containerAriaLabel={t("notifications")}
            />
          </ThemeProvider>
        </AppIntlProvider>
      </body>
    </html>
  )
}

export default LocaleLayout
