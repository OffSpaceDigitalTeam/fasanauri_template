"use client"

import { Search, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useMenuSearch } from "@/hooks/menu/useMenuSearch"
import { cn } from "@/lib/utils"
import type { FocusEvent, ReactElement } from "react"

const MenuSearch = (): ReactElement => {
  const t = useTranslations("Menu")
  const { value, handleChange, handleSubmit, clear } = useMenuSearch()
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    input.current?.focus()

    const handlePointerDown = (event: PointerEvent): void => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setOpen(false)
        trigger.current?.focus()
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const toggleOpen = (): void => {
    setOpen((current) => !current)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>): void => {
    if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false)
    }
  }

  return (
    <div
      ref={container}
      className="relative w-fit md:w-full md:max-w-md"
      onBlur={handleBlur}
    >
      <Button
        ref={trigger}
        type="button"
        variant="outline"
        size="icon-lg"
        className="relative rounded-full md:hidden"
        aria-label={t("search")}
        aria-expanded={open}
        aria-controls="menu-search-panel"
        onClick={toggleOpen}
      >
        <Search aria-hidden />
        {value && <span className="bg-primary absolute top-1 right-1 size-1.5 rounded-full" />}
      </Button>
      <form
        id="menu-search-panel"
        role="search"
        onSubmit={handleSubmit}
        className={cn(
          "bg-popover absolute top-full left-0 z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border p-2 shadow-md md:static md:mt-0 md:block md:w-full md:max-w-md md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none",
          open ? "block" : "hidden"
        )}
      >
        <div className="relative">
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            aria-label={t("search")}
            className="absolute top-1 left-1 z-10"
          >
            <Search aria-hidden />
          </Button>
          <Input
            ref={input}
            type="search"
            value={value}
            onChange={handleChange}
            maxLength={100}
            aria-label={t("search")}
            placeholder={t("searchPlaceholder")}
            className={cn(
              "h-10 bg-background pl-10 focus:border-search-focus focus-visible:border-search-focus focus-visible:shadow-none focus-visible:ring-0 focus-visible:outline-none",
              value ? "pr-10" : "pr-2"
            )}
          />
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={clear}
              aria-label={t("clearSearch")}
              className="absolute top-1 right-1"
            >
              <X aria-hidden />
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

export default MenuSearch
