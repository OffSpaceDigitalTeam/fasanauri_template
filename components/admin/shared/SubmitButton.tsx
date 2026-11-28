"use client"

import type { ReactElement } from "react"
import { useFormStatus } from "react-dom"

import { Button } from "@/components/ui/button"

interface IProps {
  label: string
  pendingLabel: string
  className?: string
  variant?: "default" | "outline"
}

const SubmitButton = ({ label, pendingLabel, className, variant }: IProps): ReactElement => {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      variant={variant}
      size="lg"
      className={className}
      loading={pending}
    >
      {pending ? pendingLabel : label}
    </Button>
  )
}

export default SubmitButton
