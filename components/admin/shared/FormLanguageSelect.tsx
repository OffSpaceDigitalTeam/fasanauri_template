"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { LOCALES, LOCALE_LABELS } from "@/constants"
import { cn } from "@/lib/utils"
import type { TLocale } from "@/types/locale"

interface IProps {
  language: TLocale
  onLanguageChange: (language: TLocale) => void
}

const FormLanguageSelect = ({ language, onLanguageChange }: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <div className="space-y-2">
      <div
        role="group"
        aria-label={t("editingLanguage")}
        className="relative isolate grid grid-cols-3 rounded-xl bg-muted/60 p-1"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 -z-10 w-[calc((100%_-_0.5rem)/3)] rounded-lg bg-primary shadow-sm transition-transform duration-350 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(${LOCALES.indexOf(language) * 100}%)` }}
        />
        {LOCALES.map((locale) => (
          <Button
            key={locale}
            type="button"
            lang={locale}
            aria-pressed={language === locale}
            variant="ghost"
            onClick={() => onLanguageChange(locale)}
            className={cn(
              "h-10 min-w-0 bg-transparent px-2 text-xs transition-colors duration-350 hover:bg-transparent active:bg-transparent sm:text-sm dark:hover:bg-transparent dark:active:bg-transparent",
              language === locale
                ? "text-primary-foreground hover:text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {LOCALE_LABELS[locale]}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t("translationHint")}</p>
    </div>
  )
}

export default FormLanguageSelect
