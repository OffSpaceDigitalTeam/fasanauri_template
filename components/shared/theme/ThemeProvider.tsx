"use client"

import { useEffect, useLayoutEffect } from "react"
import type { ReactElement, ReactNode } from "react"
import { useLocale } from "next-intl"
import { useTheme } from "@/hooks/theme/useTheme"
import { getThemeStore } from "@/lib/theme/getThemeStore"
import { restoreTheme } from "@/lib/theme/restoreTheme"
import { updateAppThemeColor } from "@/lib/pwa/updateAppThemeColor"

interface IProps {
  children: ReactNode
}

const ThemeProvider = ({ children }: IProps): ReactElement => {
  const locale = useLocale()
  const { theme, setTheme } = useTheme()

  useLayoutEffect(() => {
    // locale navigation can replace html attributes while the browser store survives.
    restoreTheme(getThemeStore().getState())
  }, [locale, setTheme])
  useEffect(() => {
    updateAppThemeColor(theme)
  }, [theme, locale])
  useEffect(() => {
    const synchronize = (event: StorageEvent): void => {
      if (event.key === "theme") {
        setTheme(event.newValue === "dark" ? "dark" : "light")
      }
    }

    window.addEventListener("storage", synchronize)

    return () => window.removeEventListener("storage", synchronize)
  }, [setTheme])

  return <>{children}</>
}

export default ThemeProvider
