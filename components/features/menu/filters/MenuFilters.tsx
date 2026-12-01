"use client"

import { ChevronDown, ChevronUp } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { useId, useLayoutEffect, useRef, useState } from "react"
import CategoryCarousel from "@/components/features/menu/filters/CategoryCarousel"
import MenuSearch from "@/components/features/menu/filters/MenuSearch"
import { Button } from "@/components/ui/button"
import { getMenuCategory } from "@/lib/menu/getMenuCategory"
import { updateMenuFilters } from "@/lib/menu/updateMenuFilters"
import { cn } from "@/lib/utils"
import type { ICategory } from "@/types/menu/menu"
import type { ReactElement } from "react"

interface IProps {
  categories: ICategory[]
  loading: boolean
}

const MenuFilters = ({ categories, loading }: IProps): ReactElement => {
  const params = useSearchParams()
  const t = useTranslations("Menu")
  const categoryListId = useId()
  const [collapsed, setCollapsed] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const previousHeight = useRef<number | null>(null)
  const requestedCategory = params.get("category")
  const category = getMenuCategory(
    categories.some((item) => item.id === requestedCategory) ? requestedCategory : null
  )

  useLayoutEffect(() => {
    const element = panel.current
    const from = previousHeight.current
    previousHeight.current = null

    if (
      !element ||
      from === null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }

    const animation = element.animate(
      [
        { height: `${from}px`, overflow: "clip" },
        { height: `${element.offsetHeight}px`, overflow: "clip" },
      ],
      { duration: 240, easing: "ease-in-out" }
    )

    return () => animation.cancel()
  }, [collapsed])

  const selectCategory = (id: string): void => {
    updateMenuFilters({ category: id }, "push")
  }

  const toggleCollapsed = (): void => {
    previousHeight.current = panel.current?.getBoundingClientRect().height ?? null
    setCollapsed((current) => !current)
  }

  const carousel = (
    <div
      key="categories"
      id={categoryListId}
      className={cn("min-w-0", !collapsed && "col-span-full")}
    >
      <CategoryCarousel
        categories={categories}
        selected={category}
        loading={loading}
        compact={collapsed}
        onSelect={selectCategory}
      />
    </div>
  )

  const search = <MenuSearch key="search" />

  return (
    <div
      ref={panel}
      className="sticky top-18 z-30 w-full shrink-0 border-b bg-menu-panel/97 backdrop-blur-md dark:bg-menu-panel"
    >
      <div
        className={cn(
          "site-container grid items-center gap-2 py-2",
          collapsed
            ? "grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[minmax(7rem,2fr)_minmax(0,3fr)_auto] xl:grid-cols-[28rem_minmax(0,1fr)_auto]"
            : "grid-cols-[minmax(0,1fr)_auto]"
        )}
      >
        {collapsed ? [search, carousel] : [carousel, search]}
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="rounded-full"
          aria-controls={categoryListId}
          aria-expanded={!collapsed}
          aria-label={t(collapsed ? "expandCategories" : "collapseCategories")}
          onClick={toggleCollapsed}
        >
          {collapsed ? <ChevronDown aria-hidden /> : <ChevronUp aria-hidden />}
        </Button>
      </div>
    </div>
  )
}

export default MenuFilters
