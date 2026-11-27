export type TPlaceFacility = "wifi" | "parking" | "outdoorSeating" | "accessible"
export type TPlaceSocialNetwork = "facebook" | "instagram"

export interface IPlaceDetails {
  phones: string[]
  email: string
  socials: { network: TPlaceSocialNetwork; url: string }[]
  facilities: TPlaceFacility[]
}
