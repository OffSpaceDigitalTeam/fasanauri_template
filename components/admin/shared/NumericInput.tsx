"use client"

import type { ChangeEvent, ComponentProps, ReactElement } from "react"
import { Input } from "@/components/ui/input"
import { INTEGER_INPUT_REGEX, PRICE_INPUT_REGEX } from "@/constants/admin/validation"

interface IProps extends Omit<ComponentProps<typeof Input>, "type" | "value" | "onChange"> {
  value: string
  onChange: (value: string) => void
  inputMode: "numeric" | "decimal"
}

const NumericInput = ({ value, onChange, inputMode, ...props }: IProps): ReactElement => {
  const pattern = inputMode === "numeric" ? INTEGER_INPUT_REGEX : PRICE_INPUT_REGEX
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    if (pattern.test(event.target.value)) {
      onChange(event.target.value)
    }
  }

  return (
    <Input
      {...props}
      type="text"
      inputMode={inputMode}
      value={value}
      onChange={handleChange}
    />
  )
}

export default NumericInput
