"use client"

import type { ReactElement } from "react"
import { CloudOff, ShieldAlert } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import SignOutButton from "@/components/admin/SignOutButton"
import { buttonVariants } from "@/components/ui/button"
import { getPathname } from "@/i18n/adminNavigation"
import { cn } from "@/lib/utils"

interface IProps {
  reason?: string
}

const AccessScreen = ({ reason }: IProps): ReactElement => {
  const locale = useLocale()
  const t = useTranslations("Admin")
  const accessDenied =
    reason === "apiForbidden" || reason === "apiMembershipRequired" || reason === "apiOwnerRequired"

  const description =
    accessDenied || reason === "apiConfiguration" || reason === "apiInvalidResponse"
      ? reason
      : "accessUnavailableDescription"

  const StatusIcon = accessDenied ? ShieldAlert : CloudOff

  return (
    <main
      id="main-content"
      className="grid min-h-[calc(100svh-4.5rem)] place-items-center bg-muted/30 px-4 py-10 sm:px-8"
    >
      <section
        aria-labelledby="access-title"
        className="w-full max-w-lg rounded-2xl border bg-card px-6 py-8 text-center text-card-foreground motion-safe:animate-[reveal-opacity_200ms_ease-out_backwards] sm:p-10 dark:shadow-sm"
      >
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-xl bg-muted text-muted-foreground">
          <StatusIcon
            aria-hidden="true"
            className="size-7"
          />
        </div>
        <div
          role="alert"
          className="space-y-3"
        >
          <h1
            id="access-title"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {t(accessDenied ? "accessDeniedTitle" : "accessUnavailableTitle")}
          </h1>
          <p className="leading-7 text-muted-foreground">{t(description)}</p>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={getPathname({ locale, href: "/admin" })}
            className={cn(buttonVariants(), "h-10 px-5")}
          >
            {t("retry")}
          </a>
          <SignOutButton />
        </div>
      </section>
    </main>
  )
}

export default AccessScreen
