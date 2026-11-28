"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SheetClose } from "@/components/ui/sheet"

const SheetDismiss = (): ReactElement => {
  const t = useTranslations("Admin")

  return (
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
      <X aria-hidden="true" />
    </SheetClose>
  )
}

export default SheetDismiss
