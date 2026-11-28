"use client"

import { useId, useState } from "react"
import type { ComponentProps, FocusEvent, ReactElement } from "react"

import NumericInput from "@/components/admin/shared/NumericInput"
import { CURRENCY_SYMBOL } from "@/constants"
import { cn } from "@/lib/utils"

interface IProps extends Omit<
  ComponentProps<typeof NumericInput>,
  "inputMode" | "aria-invalid" | "aria-describedby"
> {
  hint?: string
  error?: string
}

const CurrencyInput = ({
  hint,
  error,
  className,
  onFocus,
  onBlur,
  ...props
}: IProps): ReactElement => {
  const id = useId()
  const [focused, setFocused] = useState(false)
  const visibleError = focused ? undefined : error
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = visibleError ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(" ")

  const focus = (event: FocusEvent<HTMLInputElement>): void => {
    setFocused(true)
    onFocus?.(event)
  }

  const blur = (event: FocusEvent<HTMLInputElement>): void => {
    setFocused(false)
    onBlur?.(event)
  }

  return (
    <div className="grid min-w-0 gap-2">
      <div className="relative">
        <NumericInput
          {...props}
          inputMode="decimal"
          className={cn("pr-8", className)}
          onFocus={focus}
          onBlur={blur}
          aria-invalid={Boolean(visibleError)}
          aria-describedby={describedBy || undefined}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
        >
          {CURRENCY_SYMBOL}
        </span>
      </div>
      {hint && (
        <p
          id={hintId}
          className="text-xs text-muted-foreground"
        >
          {hint}
        </p>
      )}
      {visibleError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-destructive"
        >
          {visibleError}
        </p>
      )}
    </div>
  )
}

export default CurrencyInput
