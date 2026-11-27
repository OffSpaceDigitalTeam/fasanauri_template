import { proxyOffspace } from "@/api/server/proxyOffspace"
import { apiResponse } from "@/api/server/apiResponse"
import { getRestaurant } from "@/api/server/getRestaurant"

export async function GET(): Promise<Response> {
  return apiResponse(() => proxyOffspace("/restaurant", getRestaurant))
}
