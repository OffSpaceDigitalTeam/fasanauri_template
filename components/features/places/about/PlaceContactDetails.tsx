import { Mail, MapPin, Phone } from "lucide-react"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import PlaceSocialLinks from "@/components/features/places/about/PlaceSocialLinks"
import type { IPlace } from "@/types/place"
import type { IPlaceDetails } from "@/types/placeDetails"

interface IProps {
  place: IPlace
  details: IPlaceDetails
}

const PlaceContactDetails = ({ place, details }: IProps): ReactElement => {
  const t = useTranslations("Information")

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 text-lg font-medium">{t("location")}</h2>
        <a
          href={place.mapsURL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 rounded-sm text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 sm:text-base"
        >
          <MapPin
            className="size-5 shrink-0"
            aria-hidden
          />
          {place.pickupAddress || t("viewMap")}
        </a>
      </section>
      <section>
        <h2 className="mb-4 flex items-center gap-3 text-lg font-medium">
          <Phone
            className="size-5 text-muted-foreground"
            aria-hidden
          />
          {t("phones")}
        </h2>
        <ul className="space-y-2 text-sm text-muted-foreground sm:text-base">
          {details.phones.map((phone) => (
            <li key={phone}>{phone}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-4 flex items-center gap-3 text-lg font-medium">
          <Mail
            className="size-5 text-muted-foreground"
            aria-hidden
          />
          {t("email")}
        </h2>
        <p className="text-sm break-all text-muted-foreground sm:text-base">{details.email}</p>
      </section>
      <PlaceSocialLinks socials={details.socials} />
    </div>
  )
}

export default PlaceContactDetails
