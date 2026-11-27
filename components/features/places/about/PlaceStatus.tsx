"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import type { ReactElement } from "react"

import { isPlaceOpen } from "@/lib/places/isPlaceOpen"
import type { ILocationHours } from "@/types/api/catalog"

interface IProps {
  hours: ILocationHours[]
  timezone: string
  initialTime: number
}

const PlaceStatus = ({ hours, timezone, initialTime }: IProps): ReactElement => {
  const t = useTranslations("Information")
  const [now, setNow] = useState(initialTime)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)

    return () => window.clearInterval(timer)
  }, [])

  return <p aria-live="polite">{t(isPlaceOpen(hours, timezone, now) ? "openNow" : "closed")}</p>
}

export default PlaceStatus
