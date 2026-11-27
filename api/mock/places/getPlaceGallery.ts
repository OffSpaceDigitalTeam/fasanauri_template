import type { IPlace, IPlaceGalleryImage } from "@/types/place"
import { getMockId } from "@/api/mock/catalog/getMockId"

// the backend has no gallery route yet. replace these placeholders when an actual media API is ready.
export const getPlaceGallery = async (place: IPlace): Promise<IPlaceGalleryImage[]> => {
  const count = place.id === getMockId("location/leonidze") ? 1 : 4

  return Array.from({ length: count }, (_, index) => ({
    id: `${place.id}-placeholder-${index + 1}`,
    imageURL: place.imageURL,
  }))
}
