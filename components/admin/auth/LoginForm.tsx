"use client"

import { useActionState, useState } from "react"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { signIn } from "@/lib/admin/auth/signIn"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import type { ILoginState } from "@/types/admin/auth"

const INITIAL_STATE: ILoginState = { error: null }

const LoginForm = (): ReactElement => {
  const locale = useLocale()
  const t = useTranslations("Admin")
  const [state, action, pending] = useActionState(signIn.bind(null, locale), INITIAL_STATE)
  const [showPassword, setShowPassword] = useState(false)

  const togglePassword = (): void => {
    setShowPassword((visible) => !visible)
  }

  return (
    <form
      action={action}
      className="space-y-6"
      noValidate
    >
      <div className="space-y-2.5">
        <Label htmlFor="email">{t("email")}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          className="h-12 px-3.5"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "login-error" : undefined}
        />
      </div>
      <div className="space-y-2.5">
        <Label htmlFor="password">{t("password")}</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="h-12 pr-14 pl-3.5"
            aria-invalid={Boolean(state.error)}
            aria-describedby={state.error ? "login-error" : undefined}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={togglePassword}
            aria-label={t(showPassword ? "hidePassword" : "showPassword")}
            aria-controls="password"
            aria-pressed={showPassword}
            className="absolute top-1 right-1 size-10"
          >
            {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </Button>
        </div>
      </div>
      {state.error && (
        <p
          id="login-error"
          role="alert"
          className="text-sm text-destructive"
        >
          {t(getAdminMessageKey(state.error))}
        </p>
      )}
      <Button
        type="submit"
        loading={pending}
        className="h-12 w-full px-4 text-sm"
      >
        {pending ? t("working") : t("signIn")}
      </Button>
    </form>
  )
}

export default LoginForm
