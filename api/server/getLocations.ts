import "server-only"

import { cache } from "react"
import { backendRequest } from "@/api/server/backendRequest"
import { getMockLocations } from "@/api/mock/catalog/getMockLocations"
import { getMockPage } from "@/api/mock/catalog/getMockPage"
import { readBackendPages } from "@/api/server/readBackendPages"
import { backendPageSchema } from "@/schemas/api/backendPageSchema"
import { locationSchema } from "@/schemas/api/locationSchema"
import type { ILocation } from "@/types/api/catalog"

export const getLocations = cache(async (): Promise<ILocation[]> => {
  return readBackendPages((limit, offset) =>
    backendRequest(
      `/locations?limit=${limit}&offset=${offset}`,
      backendPageSchema(locationSchema),
      () => getMockPage(getMockLocations(), limit, offset)
    )
  )
})
