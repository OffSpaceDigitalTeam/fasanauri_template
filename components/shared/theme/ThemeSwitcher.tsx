"use client"

import { Moon, Sun } from "lucide-react"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import { Button } from "@/components/ui/button"
import { getThemeStore } from "@/lib/theme/getThemeStore"
import { transitionTheme } from "@/lib/theme/transitionTheme"

const ThemeSwitcher = (): ReactElement => {
  const t = useTranslations("Common")

  const toggleTheme = (): void => {
    transitionTheme(() => {
      const { theme, setTheme } = getThemeStore().getState()
      setTheme(theme === "dark" ? "light" : "dark")
    })
  }

  return (
    <Button
      variant="secondary"
      size="icon"
      onClick={toggleTheme}
      aria-label={t("toggleTheme")}
      className="size-10 shrink-0"
    >
      <Moon
        className="size-5 dark:hidden"
        aria-hidden
      />
      <Sun
        className="hidden size-5 dark:block"
        aria-hidden
      />
    </Button>
  )
}

export default ThemeSwitcher
