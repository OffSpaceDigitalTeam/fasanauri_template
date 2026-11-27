"use client"

import type { ReactElement } from "react"

import Image from "next/image"
import { Check, X } from "lucide-react"
import { useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { LOCALES, LOCALE_FLAGS, LOCALE_LABELS } from "@/constants"
import { Link, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

const LanguageSwitcher = (): ReactElement => {
  const locale = useLocale()
  const t = useTranslations("Common")
  const pathname = usePathname()
  const params = useSearchParams()
  const [open, setOpen] = useState(false)
  const close = (): void => {
    setOpen(false)
  }

  const href = `${pathname}${params.size ? `?${params}` : ""}`

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("language")}
            className="h-auto min-h-7 w-auto border-0 p-0 hover:bg-transparent active:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent dark:active:bg-transparent"
          />
        }
      >
        <Image
          src={LOCALE_FLAGS[locale]}
          alt=""
          width={30}
          height={20}
          loading="eager"
          className="h-auto w-[30px] rounded-xs"
          unoptimized
        />
      </SheetTrigger>
      <SheetContent
        showCloseButton={false}
        className="notice-side-sheet data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b px-5 py-6 pr-14">
          <SheetTitle>{t("language")}</SheetTitle>
          <SheetDescription>{t("languageDescription")}</SheetDescription>
        </SheetHeader>
        <SheetClose
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("close")}
              className="absolute top-5 right-4"
            />
          }
        >
          <X aria-hidden />
        </SheetClose>
        <nav
          aria-label={t("language")}
          className="space-y-3 px-5 py-2"
        >
          {LOCALES.map((language) => (
            <Link
              key={language}
              href={href}
              locale={language}
              hrefLang={language}
              lang={language}
              replace
              scroll={false}
              onClick={close}
              aria-current={locale === language ? "true" : undefined}
              className={cn(
                buttonVariants({
                  variant: locale === language ? "secondary" : "outline",
                }),
                "h-16 w-full justify-start gap-4 rounded-xl px-4"
              )}
            >
              <Image
                src={LOCALE_FLAGS[language]}
                alt=""
                width={48}
                height={32}
                className="h-8 w-12 rounded-sm object-cover ring-1 ring-border"
                unoptimized
              />
              <span className="flex-1 text-base">{LOCALE_LABELS[language]}</span>
              {locale === language && <Check aria-hidden />}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

export default LanguageSwitcher
