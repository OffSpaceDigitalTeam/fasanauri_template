import { MapPin } from "lucide-react"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import PlaceStatus from "@/components/features/places/about/PlaceStatus"
import type { IPlace } from "@/types/place"

interface IProps {
  place: IPlace
  initialTime: number
}

const PlaceGalleryCaption = ({ place, initialTime }: IProps): ReactElement => {
  const t = useTranslations("Information")

  return (
    <div className="space-y-4">
      <p className="text-sm">{t("about")}</p>
      <h1 className="max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl">
        {t("branchName", { place: place.name })}
      </h1>
      <PlaceStatus
        hours={place.hours}
        timezone={place.timezone}
        initialTime={initialTime}
      />
      <a
        href={place.mapsURL}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto inline-flex items-center gap-2 rounded-sm text-sm underline underline-offset-4 focus-visible:outline-2 sm:text-base"
      >
        <MapPin
          className="size-5 shrink-0"
          aria-hidden
        />
        {place.pickupAddress || t("viewMap")}
      </a>
    </div>
  )
}

export default PlaceGalleryCaption
