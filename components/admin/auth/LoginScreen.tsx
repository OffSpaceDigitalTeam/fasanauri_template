"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import LoginForm from "@/components/admin/auth/LoginForm"
import {
  ADMIN_LOGIN_AREA_CLASS_NAME,
  ADMIN_LOGIN_CONTENT_CLASS_NAME,
  ADMIN_LOGIN_DESCRIPTION_CLASS_NAME,
  ADMIN_LOGIN_TITLE_CLASS_NAME,
} from "@/constants/admin/loginLayout"
import { cn } from "@/lib/utils"

const LoginScreen = (): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <main
      id="main-content"
      className={ADMIN_LOGIN_AREA_CLASS_NAME}
    >
      <section
        className={cn(
          ADMIN_LOGIN_CONTENT_CLASS_NAME,
          "motion-safe:animate-[reveal-opacity_200ms_ease-out_backwards]"
        )}
      >
        <div className="mb-8 space-y-3">
          <h1 className={ADMIN_LOGIN_TITLE_CLASS_NAME}>{t("loginTitle")}</h1>
          <p className={ADMIN_LOGIN_DESCRIPTION_CLASS_NAME}>{t("loginDescription")}</p>
        </div>
        <LoginForm />
      </section>
    </main>
  )
}

export default LoginScreen
