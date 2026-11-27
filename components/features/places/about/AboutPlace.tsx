import type { ReactElement } from "react"
import { Suspense } from "react"
import { connection } from "next/server"

import AboutPlaceContent from "@/components/features/places/about/AboutPlaceContent"
import AboutPlaceLoading from "@/components/features/places/about/AboutPlaceLoading"
import { getLocations } from "@/api/server/getLocations"
import { getPlace } from "@/api/adapters/getPlace"

interface IProps {
  searchParams: PageProps<"/[locale]/about">["searchParams"]
}

const AboutPlace = async ({ searchParams }: IProps): Promise<ReactElement> => {
  await connection()
  const params = await searchParams
  const locations = await getLocations()
  const location = locations.find((item) => item.id === params.place) ?? locations[0]

  if (!location) {
    throw new Error("No active locations")
  }

  const place = getPlace(location)

  return (
    // a branch change resets the gallery boundary instead of retaining the previous branch during loading.
    <Suspense
      key={place.id}
      fallback={<AboutPlaceLoading />}
    >
      <AboutPlaceContent place={place} />
    </Suspense>
  )
}

export default AboutPlace
