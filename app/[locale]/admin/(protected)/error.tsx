"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"

interface IProps {
  retry: () => void
}

const AdminError = ({ retry }: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <section
      role="alert"
      className="space-y-4 rounded-xl border bg-card p-8"
    >
      <h1 className="text-xl font-semibold">{t("errorTitle")}</h1>
      <p className="text-muted-foreground">{t("errorDescription")}</p>
      <Button onClick={retry}>{t("retry")}</Button>
    </section>
  )
}

export default AdminError
