import { Clock } from "lucide-react"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"
import { WEEK_DAYS } from "@/constants"
import type { ILocationHours } from "@/types/api/catalog"
interface IProps {
  hours: ILocationHours[]
}
const PlaceOpeningHours = ({ hours }: IProps): ReactElement => {
  const t = useTranslations("Information")

  return (
    <section aria-labelledby="opening-hours">
      <h2
        id="opening-hours"
        className="mb-6 flex items-center gap-3 text-lg font-medium"
      >
        <Clock
          className="size-5 text-muted-foreground"
          aria-hidden
        />
        {t("hours")}
      </h2>
      <dl className="w-fit space-y-5 text-sm sm:text-base">
        {WEEK_DAYS.map((day, index) => {
          const intervals = hours.filter((interval) => interval.weekday === (index + 1) % 7)

          return (
            <div
              key={day}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-8 text-muted-foreground"
            >
              <dt>{t(day)}</dt>
              <dd className="shrink-0 tabular-nums">
                {intervals.length === 0
                  ? t("closed")
                  : intervals
                      .map(
                        (interval) =>
                          `${interval.opensAt.slice(0, 5)} – ${interval.closesAt.slice(0, 5)}`
                      )
                      .join(", ")}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

export default PlaceOpeningHours
