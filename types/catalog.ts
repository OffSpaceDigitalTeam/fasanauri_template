import type { IRestaurant } from "@/types/api/catalog"
import type { IPlace } from "@/types/place"

export interface ICatalogContext {
  restaurant: IRestaurant
  places: IPlace[]
  demo: boolean
}
