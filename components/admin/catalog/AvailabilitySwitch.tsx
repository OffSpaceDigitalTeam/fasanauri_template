"use client"

import { useId } from "react"
import type { ReactElement, Ref } from "react"
import { Switch } from "@base-ui/react/switch"
import { CircleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface IProps {
  label: string
  hint: string
  checked: boolean
  disabled: boolean
  pending?: boolean
  onChange: (checked: boolean) => void
  onBlur?: () => void
  controlRef?: Ref<HTMLElement>
}

const AvailabilitySwitch = ({
  label,
  hint,
  checked,
  disabled,
  pending,
  onChange,
  onBlur,
  controlRef,
}: IProps): ReactElement => {
  const labelId = useId()
  const hintId = useId()

  return (
    <div className="flex min-h-9 items-center gap-2 text-sm font-medium">
      <Switch.Root
        render={<button type="button" />}
        nativeButton
        ref={controlRef}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        onBlur={onBlur}
        aria-labelledby={labelId}
        aria-describedby={hintId}
        aria-busy={pending}
        className="group/switch relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-input bg-muted px-0.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-55 data-checked:border-primary data-checked:bg-primary motion-reduce:transition-none"
      >
        <Switch.Thumb className="pointer-events-none block size-4 rounded-full bg-muted-foreground transition-transform group-data-checked/switch:translate-x-5 group-data-checked/switch:bg-primary-foreground motion-reduce:transition-none" />
      </Switch.Root>
      <span id={labelId}>{label}</span>
      <span
        id={hintId}
        className="sr-only"
      >
        {hint}
      </span>
      <TooltipProvider delay={150}>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={hint}
                className="rounded-full text-muted-foreground"
              />
            }
          >
            <CircleAlert aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{hint}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}

export default AvailabilitySwitch
