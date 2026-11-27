"use client"

import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import SocialIcon from "@/components/shared/SocialIcon"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ABOUT_TOOLTIP_DELAY_MS, ABOUT_TOOLTIP_TRIGGER_CLASS_NAME } from "@/constants/interaction"
import type { IPlaceDetails } from "@/types/placeDetails"

interface IProps {
  socials: IPlaceDetails["socials"]
}

const PlaceSocialLinks = ({ socials }: IProps): ReactElement => {
  const t = useTranslations("Information")

  return (
    <section>
      <h2 className="mb-4 text-lg font-medium">{t("social")}</h2>
      <TooltipProvider delay={ABOUT_TOOLTIP_DELAY_MS}>
        <ul className="flex flex-wrap gap-3">
          {socials.map(({ network, url }) => (
            <li key={network}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t(network)}
                      className={ABOUT_TOOLTIP_TRIGGER_CLASS_NAME}
                    />
                  }
                >
                  <SocialIcon network={network} />
                </TooltipTrigger>
                <TooltipContent>{t(network)}</TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      </TooltipProvider>
    </section>
  )
}

export default PlaceSocialLinks
