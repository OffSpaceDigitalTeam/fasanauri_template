"use client"

import { useEffect, useRef, useState } from "react"
import type { ReactElement, ReactNode } from "react"
import { useTranslations } from "next-intl"
import { ChevronRight } from "lucide-react"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface IProps {
  children: ReactNode
}

const ModifierDisclosure = ({ children }: IProps): ReactElement => {
  const t = useTranslations("Admin")

  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const content = panel.current
    const body = content?.closest<HTMLElement>("[data-admin-modal-body]")

    if (!open || !content || !body) {
      return
    }

    let cancelled = false
    const scrollToOptions = async (): Promise<void> => {
      await Promise.allSettled(content.getAnimations().map((animation) => animation.finished))

      if (!cancelled) {
        const end = content.parentElement?.getBoundingClientRect().bottom
        const distance =
          (end ?? content.getBoundingClientRect().bottom) - body.getBoundingClientRect().bottom

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

        if (distance > 0) {
          body.scrollBy({ top: distance, behavior: reducedMotion ? "instant" : "smooth" })
        }
      }
    }

    const frame = requestAnimationFrame(() => void scrollToOptions())

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [open])

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="rounded-xl border p-4"
    >
      <CollapsibleTrigger
        type="button"
        className="group flex w-full cursor-pointer items-center gap-2 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none"
        />
        {t("manageModifierGroups")}
      </CollapsibleTrigger>
      <CollapsibleContent
        ref={panel}
        keepMounted
        className="grid grid-rows-[1fr] overflow-hidden opacity-100 motion-safe:transition-[grid-template-rows,opacity,visibility] motion-safe:duration-250 data-closed:pointer-events-none data-closed:invisible data-closed:grid-rows-[0fr] data-closed:opacity-0"
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export default ModifierDisclosure
