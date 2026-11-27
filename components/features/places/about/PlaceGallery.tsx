import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import PlaceCarousel from "@/components/features/places/about/PlaceCarousel"
import PlaceGalleryCaption from "@/components/features/places/about/PlaceGalleryCaption"
import PlaceGalleryImage from "@/components/features/places/about/PlaceGalleryImage"
import PageBreadcrumbs from "@/components/shared/navigation/PageBreadcrumbs"
import { cn } from "@/lib/utils"
import type { IPlace, IPlaceGalleryImage } from "@/types/place"

interface IProps {
  place: IPlace
  images: IPlaceGalleryImage[]
  initialTime: number
}

const PlaceGallery = ({ place, images, initialTime }: IProps): ReactElement => {
  const t = useTranslations("Information")
  const multipleImages = images.length > 1
  const image = images[0] ?? { id: place.id, imageURL: place.imageURL }

  return (
    <div className="relative isolate w-full">
      {multipleImages ? (
        <PlaceCarousel
          place={place}
          images={images}
        />
      ) : (
        <PlaceGalleryImage
          place={place}
          image={image}
          index={0}
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30">
        <div className="site-container max-w-[1440px] pt-4 sm:pt-6">
          <div className="pointer-events-auto w-fit max-w-full">
            <PageBreadcrumbs
              current={t("about")}
              placeId={place.id}
              overImage
            />
          </div>
        </div>
      </div>
      <div className="place-gallery-overlay pointer-events-none absolute inset-0">
        <div
          className={cn(
            "site-container max-w-[1440px] flex h-full flex-col justify-end py-8 sm:py-12",
            multipleImages && "pb-24 sm:pb-32"
          )}
        >
          <PlaceGalleryCaption
            place={place}
            initialTime={initialTime}
          />
        </div>
      </div>
    </div>
  )
}

export default PlaceGallery
