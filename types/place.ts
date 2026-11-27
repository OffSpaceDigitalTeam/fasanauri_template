import type { ILocation } from "@/types/api/catalog"

export interface IPlace extends Omit<ILocation, "latitude" | "longitude"> {
  latitude: number
  longitude: number
  imageURL: string
  mapsURL: string
}
export interface IPlaceGalleryImage {
  id: string
  imageURL: string
}
