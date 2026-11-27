"use client"

import { useSearchParams } from "next/navigation"
import { useCatalog } from "@/hooks/useCatalog"
import type { IPlace } from "@/types/place"

export const useSelectedPlace = (): IPlace => {
  const params = useSearchParams()
  const { places } = useCatalog()

  return places.find((place) => place.id === params.get("place")) ?? places[0]
}
