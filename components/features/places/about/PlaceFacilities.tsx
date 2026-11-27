"use client"

import { Accessibility, ParkingCircle, Trees, Wifi } from "lucide-react"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ABOUT_TOOLTIP_DELAY_MS, ABOUT_TOOLTIP_TRIGGER_CLASS_NAME } from "@/constants/interaction"
import type { TPlaceFacility } from "@/types/placeDetails"

interface IProps {
  facilities: TPlaceFacility[]
}

const FACILITY_ICONS = {
  wifi: Wifi,
  parking: ParkingCircle,
  outdoorSeating: Trees,
  accessible: Accessibility,
}

const PlaceFacilities = ({ facilities }: IProps): ReactElement => {
  const t = useTranslations("Information")

  return (
    <section>
      <h2 className="mb-5 text-lg font-medium">{t("facilities")}</h2>
      <TooltipProvider delay={ABOUT_TOOLTIP_DELAY_MS}>
        <ul className="flex flex-wrap gap-3">
          {facilities.map((facility) => {
            const Icon = FACILITY_ICONS[facility]

            return (
              <li key={facility}>
                <Tooltip>
                  <TooltipTrigger
                    aria-label={t(facility)}
                    className={ABOUT_TOOLTIP_TRIGGER_CLASS_NAME}
                  >
                    <Icon
                      className="size-5"
                      aria-hidden
                    />
                  </TooltipTrigger>
                  <TooltipContent>{t(facility)}</TooltipContent>
                </Tooltip>
              </li>
            )
          })}
        </ul>
      </TooltipProvider>
    </section>
  )
}

export default PlaceFacilities
