import Image from "next/image"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import type { IPlace, IPlaceGalleryImage } from "@/types/place"

interface IProps {
  place: IPlace
  image: IPlaceGalleryImage
  index: number
}

const PlaceGalleryImage = ({ place, image, index }: IProps): ReactElement => {
  const t = useTranslations("Information")

  return (
    <div className="relative h-[71.5svh] min-h-88 max-h-[52.8rem] w-full bg-muted">
      <Image
        src={image.imageURL}
        fill
        sizes="100vw"
        loading={index === 0 ? "eager" : "lazy"}
        alt={t("galleryImage", { place: place.name, number: index + 1 })}
        className="object-cover"
      />
    </div>
  )
}

export default PlaceGalleryImage
