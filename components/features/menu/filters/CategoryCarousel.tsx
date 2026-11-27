"use client"

import type { ReactElement } from "react"

import { useLayoutEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"

import placeholderFood from "@/assets/images/placeholder_food.webp"
import CategoryCarouselItem from "@/components/features/menu/filters/CategoryCarouselItem"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Skeleton } from "@/components/ui/skeleton"
import type { CarouselApi as TCarouselApi } from "@/components/ui/carousel"
import type { ICategory } from "@/types/menu/menu"
import { ECategory } from "@/constants"
import { useCategoryCarousel } from "@/hooks/menu/useCategoryCarousel"
import { getCategoryAnchor, getCategorySnap } from "@/lib/menu/getCategorySnap"
import { cn } from "@/lib/utils"

const previousOffset = "-left-12 sm:-left-8 xl:-left-(--category-arrow-outset)"
const nextOffset = "-right-12 sm:-right-8 xl:-right-(--category-arrow-outset)"

interface IProps {
  categories: ICategory[]
  selected: string
  loading: boolean
  compact: boolean
  onSelect: (id: string) => void
}

const CategoryCarousel = ({
  categories,
  selected,
  loading,
  compact,
  onSelect,
}: IProps): ReactElement => {
  const t = useTranslations("Menu")
  const [api, setApi] = useState<TCarouselApi>()
  const previousLayout = useRef<boolean | null>(null)
  const carousel = useCategoryCarousel(api)
  useLayoutEffect(() => {
    if (!api) {
      return
    }

    const firstPosition = previousLayout.current === null
    const layoutChanged = !firstPosition && previousLayout.current !== compact
    previousLayout.current = compact
    const selectedIndex = categories.findIndex((category) => category.id === selected) + 1
    const priorSlides = api.internalEngine().slideRegistry[api.selectedScrollSnap()]
    const anchor = layoutChanged ? getCategoryAnchor(priorSlides, selectedIndex) : selectedIndex

    if (layoutChanged) {
      // measures the new layout before paint so its first frame is already at the current category.
      api.reInit()
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    api.scrollTo(
      getCategorySnap(api.internalEngine().slideRegistry, anchor),
      firstPosition || layoutChanged || reducedMotion
    )
  }, [api, categories, compact, selected])

  return (
    <Carousel
      setApi={setApi}
      opts={{ align: "center", dragFree: true, slidesToScroll: 1, containScroll: "trimSnaps" }}
      aria-label={t("categories")}
      aria-roledescription={t("carousel")}
      className={cn(
        "min-w-0",
        compact
          ? "md:mx-10"
          : "mx-10 xl:mx-2 xl:[--category-arrow-outset:calc(2.625rem_+_max(0px,(100vw_-_115rem)/4))]"
      )}
      onKeyDownCapture={carousel.handleKeyDown}
    >
      <div
        className={cn(
          "min-w-0",
          compact &&
            "rounded-xl border border-border bg-background/80 px-2.5 [&>[data-slot=carousel-content]]:mask-[linear-gradient(to_right,transparent,black_var(--category-start),black_calc(100%_-_var(--category-end)),transparent)]",
          carousel.canScrollPrev ? "[--category-start:0.75rem]" : "[--category-start:0px]",
          carousel.canScrollNext ? "[--category-end:0.75rem]" : "[--category-end:0px]"
        )}
      >
        <CarouselContent className={cn("-ml-1 touch-pan-y py-1", compact && "justify-end-safe")}>
          <CategoryCarouselItem
            id={ECategory.All}
            title={t("all")}
            imageURL={placeholderFood.src}
            selected={!selected}
            compact={compact}
            eager
            onSelect={onSelect}
          />
          {loading
            ? Array.from({ length: 10 }, (_, index) => (
                <CarouselItem
                  key={`category-skeleton-${index}`}
                  className={cn("basis-24 pl-1", !compact && "sm:basis-28")}
                >
                  <div className="flex flex-col items-center justify-start gap-1 p-2">
                    {!compact && <Skeleton className="aspect-square w-full shrink-0 rounded-lg" />}
                    <div className="flex h-9 w-full items-center justify-center">
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                  </div>
                </CarouselItem>
              ))
            : categories.map((category, index) => (
                <CategoryCarouselItem
                  key={category.id}
                  id={category.id}
                  title={category.name}
                  imageURL={category.imageURL}
                  selected={selected === category.id}
                  compact={compact}
                  eager={index < 12}
                  onSelect={onSelect}
                />
              ))}
        </CarouselContent>
      </div>
      <CarouselPrevious
        className={cn(
          "inset-y-0 my-auto",
          compact
            ? "-left-10 hidden size-9 rounded-full md:inline-flex"
            : `${previousOffset} size-8 xl:size-7`
        )}
        aria-label={`${t("previousCategories")}, ${t("hiddenCategories", { count: carousel.left })}`}
        onClick={carousel.scrollPrev}
        disabled={!carousel.canScrollPrev}
      />
      <CarouselNext
        className={cn(
          "inset-y-0 my-auto",
          compact
            ? "-right-10 hidden size-9 rounded-full md:inline-flex"
            : `${nextOffset} size-8 xl:size-7`
        )}
        aria-label={`${t("nextCategories")}, ${t("hiddenCategories", { count: carousel.right })}`}
        onClick={carousel.scrollNext}
        disabled={!carousel.canScrollNext}
      />
      {!compact && (
        <>
          <span
            className={`${previousOffset} pointer-events-none absolute top-1/2 mt-4 w-8 text-center text-xs tabular-nums xl:w-7`}
            aria-hidden
          >
            {carousel.left > 0 ? `+${carousel.left}` : null}
          </span>
          <span
            className={`${nextOffset} pointer-events-none absolute top-1/2 mt-4 w-8 text-center text-xs tabular-nums xl:w-7`}
            aria-hidden
          >
            {carousel.right > 0 ? `+${carousel.right}` : null}
          </span>
        </>
      )}
    </Carousel>
  )
}

export default CategoryCarousel
