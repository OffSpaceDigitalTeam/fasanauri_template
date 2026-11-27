import type { IPlace } from "@/types/place"

export const getPlaceHref = (
  pathname: string,
  requestedPlace: string | null,
  places: Pick<IPlace, "id">[],
  cartPlaceId?: string
): { pathname: string; query?: { place: string } } => {
  const place =
    cartPlaceId ??
    places.find((item) => item.id === requestedPlace)?.id ??
    places[0]?.id ??
    requestedPlace

  return { pathname, query: place ? { place } : undefined }
}
