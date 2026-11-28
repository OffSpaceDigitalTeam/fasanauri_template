"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import ConfirmDialog from "@/components/admin/shared/ConfirmDialog"
import { Button } from "@/components/ui/button"

interface IProps {
  onRemove: () => void
  disabled: boolean
}

const RemoveCatalogImageButton = ({ onRemove, disabled }: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const [open, setOpen] = useState(false)

  const remove = (): void => {
    onRemove()
    setOpen(false)
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={disabled}
      >
        {t("removeImage")}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t("removeImage")}
        description={t("removeImageDescription")}
      >
        <Button
          type="button"
          variant="destructive"
          onClick={remove}
          disabled={disabled}
        >
          {t("removeImage")}
        </Button>
      </ConfirmDialog>
    </>
  )
}

export default RemoveCatalogImageButton
