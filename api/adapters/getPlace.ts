import type { ILocation } from "@/types/api/catalog"
import type { IPlace } from "@/types/place"

export const getPlace = (location: ILocation): IPlace => {
  return {
    ...location,
    latitude: Number(location.latitude),
    longitude: Number(location.longitude),
    imageURL: "/images/placeholder_place_image.webp",
    mapsURL: `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`,
  }
}
