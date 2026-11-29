"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import PlaceGalleryImage from "@/components/features/places/about/PlaceGalleryImage"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import type { CarouselApi as TCarouselApi } from "@/components/ui/carousel"
import type { IPlace, IPlaceGalleryImage } from "@/types/place"

interface IProps {
  place: IPlace
  images: IPlaceGalleryImage[]
}

const PlaceCarousel = ({ place, images }: IProps): ReactElement => {
  const t = useTranslations("Information")
  const [api, setApi] = useState<TCarouselApi>()
  const [selected, setSelected] = useState(0)
  useEffect(() => {
    if (!api) {
      return
    }

    const select = (): void => {
      setSelected(api.selectedScrollSnap())
    }

    api.on("select", select)

    return () => {
      api.off("select", select)
    }
  }, [api])

  const previous = (): void => {
    api?.scrollPrev(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  }

  const next = (): void => {
    api?.scrollNext(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  }

  return (
    <Carousel
      opts={{ loop: true, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      setApi={setApi}
      aria-label={t("gallery")}
      className="w-full"
    >
      <CarouselContent className="ml-0">
        {images.map((image, index) => (
          <CarouselItem
            key={image.id}
            className="pl-0"
            aria-label={t("slideCount", { current: index + 1, total: images.length })}
          >
            <PlaceGalleryImage
              place={place}
              image={image}
              index={index}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
        <div className="site-container max-w-[1440px] pb-8 sm:pb-12">
          <div className="pointer-events-auto flex w-fit items-center gap-3">
            <Button
              variant="secondary"
              size="icon"
              onClick={previous}
              aria-label={t("previousImage")}
              className="rounded-full"
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={next}
              aria-label={t("nextImage")}
              className="rounded-full"
            >
              <ChevronRight aria-hidden />
            </Button>
            <span
              aria-live="polite"
              className="ml-3 text-sm tabular-nums text-image-foreground"
            >
              {t("slideCount", { current: selected + 1, total: images.length })}
            </span>
          </div>
        </div>
      </div>
    </Carousel>
  )
}

export default PlaceCarousel
