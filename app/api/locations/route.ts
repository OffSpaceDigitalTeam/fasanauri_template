import { apiResponse } from "@/api/server/apiResponse"
import { getLocations } from "@/api/server/getLocations"

export async function GET(): Promise<Response> {
  return apiResponse(getLocations)
}
