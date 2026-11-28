"use client"

import type { ReactElement, ReactNode } from "react"
import { useTranslations } from "next-intl"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface IProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  children: ReactNode
}

const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  children,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-md p-6"
      >
        <DialogTitle className="text-xl font-semibold leading-7">{title}</DialogTitle>
        <DialogDescription className="leading-6">{description}</DialogDescription>
        <div className="mt-3 flex justify-end gap-3">
          <DialogClose
            autoFocus
            render={<Button variant="outline" />}
          >
            {t("cancel")}
          </DialogClose>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ConfirmDialog
