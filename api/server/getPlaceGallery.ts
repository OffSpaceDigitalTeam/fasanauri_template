import "server-only"

import { getPlaceGallery as getMockPlaceGallery } from "@/api/mock/places/getPlaceGallery"
import type { IPlace, IPlaceGalleryImage } from "@/types/place"

// the actual backend will replace the gallery fixture when a media contract is ready.
export const getPlaceGallery = async (place: IPlace): Promise<IPlaceGalleryImage[]> => {
  return getMockPlaceGallery(place)
}
