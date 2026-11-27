"use client"

import type { ReactElement } from "react"

import CardImage from "@/components/shared/media/CardImage"
import { Button } from "@/components/ui/button"
import { CarouselItem } from "@/components/ui/carousel"
import { cn } from "@/lib/utils"

interface IProps {
  id: string
  title: string
  imageURL: string
  selected: boolean
  compact: boolean
  eager?: boolean
  onSelect: (id: string) => void
}

const CategoryCarouselItem = ({
  id,
  title,
  imageURL,
  selected,
  compact,
  eager = false,
  onSelect,
}: IProps): ReactElement => {
  const selectCategory = (): void => {
    onSelect(id)
  }

  return (
    <CarouselItem
      className={cn("pl-1", compact ? "max-w-full basis-auto" : "basis-24 sm:basis-28")}
      aria-label={title}
    >
      <Button
        variant="ghost"
        onClick={selectCategory}
        disabled={selected}
        aria-label={title}
        aria-pressed={selected}
        className={cn(
          "group/card w-full transition-colors",
          compact
            ? "h-9 min-w-0 px-3 text-xs"
            : "h-auto flex-col justify-start gap-2 rounded-xl p-2 whitespace-normal",
          selected && "bg-category-selected text-primary-foreground disabled:opacity-100"
        )}
      >
        {!compact && (
          <span className="relative grid aspect-square w-full shrink-0 overflow-hidden rounded-lg">
            <CardImage
              imageURL={imageURL}
              alt=""
              sizes="(max-width: 639px) 76px, 92px"
              eager={eager}
            />
          </span>
        )}
        <span
          className={cn(
            "min-w-0 text-center text-xs",
            compact
              ? "truncate"
              : "flex min-h-9 w-full items-center justify-center leading-[1.125rem]"
          )}
        >
          <span className={compact ? undefined : "line-clamp-2"}>
            {compact ? title : title.replaceAll("•", "•\u200b")}
          </span>
        </span>
      </Button>
    </CarouselItem>
  )
}

export default CategoryCarouselItem
