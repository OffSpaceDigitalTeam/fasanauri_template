"use client"

import { useState } from "react"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { LogOut } from "lucide-react"
import ConfirmDialog from "@/components/admin/shared/ConfirmDialog"
import SubmitButton from "@/components/admin/shared/SubmitButton"
import { Button } from "@/components/ui/button"
import { signOut } from "@/lib/admin/auth/signOut"

const SignOutButton = (): ReactElement => {
  const locale = useLocale()
  const t = useTranslations("Admin")
  const [open, setOpen] = useState(false)
  const action = signOut.bind(null, locale)

  return (
    <>
      <Button
        variant="outline"
        className="size-10 shrink-0 px-0 text-sm sm:w-auto sm:px-3"
        aria-label={t("signOut")}
        onClick={() => setOpen(true)}
      >
        <LogOut
          aria-hidden="true"
          className="sm:hidden"
        />
        <span className="hidden sm:inline">{t("signOut")}</span>
      </Button>
      <form
        id="sign-out-form"
        action={action}
        hidden
      />
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t("signOut")}
        description={t("confirmSignOut")}
      >
        <form action={action}>
          <SubmitButton
            label={t("signOut")}
            pendingLabel={t("working")}
          />
        </form>
      </ConfirmDialog>
    </>
  )
}

export default SignOutButton
