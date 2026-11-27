import "server-only"

import details from "@/api/mock/data/placeDetails.json"
import { placeDetailsSchema } from "@/schemas/api/placeDetailsSchema"
import type { IPlaceDetails } from "@/types/placeDetails"

// the actual backend will replace these shared placeholders when its location details contract is ready.
export const getPlaceDetails = async (): Promise<IPlaceDetails> => {
  return placeDetailsSchema.parse(details)
}
