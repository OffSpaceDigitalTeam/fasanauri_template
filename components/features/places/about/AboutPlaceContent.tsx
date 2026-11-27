import type { ReactElement } from "react"
import { getNow } from "next-intl/server"

import { getPlaceGallery } from "@/api/server/getPlaceGallery"
import { getPlaceDetails } from "@/api/server/getPlaceDetails"
import PlaceContactDetails from "@/components/features/places/about/PlaceContactDetails"
import PlaceFacilities from "@/components/features/places/about/PlaceFacilities"
import PlaceGallery from "@/components/features/places/about/PlaceGallery"
import PlaceOpeningHours from "@/components/features/places/about/PlaceOpeningHours"
import type { IPlace } from "@/types/place"

interface IProps {
  place: IPlace
}

const AboutPlaceContent = async ({ place }: IProps): Promise<ReactElement> => {
  const [images, details, now] = await Promise.all([
    getPlaceGallery(place),
    getPlaceDetails(),
    getNow(),
  ])

  const initialTime = now.getTime()

  return (
    <main id="main-content">
      <PlaceGallery
        place={place}
        images={images}
        initialTime={initialTime}
      />
      <div className="site-container max-w-[1440px] grid gap-12 py-12 md:grid-cols-2 md:gap-16 md:py-20">
        <PlaceContactDetails
          place={place}
          details={details}
        />
        <div className="space-y-12">
          <PlaceOpeningHours hours={place.hours} />
          <PlaceFacilities facilities={details.facilities} />
        </div>
      </div>
    </main>
  )
}

export default AboutPlaceContent
