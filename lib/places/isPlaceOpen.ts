import type { ILocationHours } from "@/types/api/catalog"

export const isPlaceOpen = (hours: ILocationHours[], timezone: string, now: number): boolean => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)

  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    parts.find((part) => part.type === "weekday")?.value ?? ""
  )

  const seconds =
    Number(parts.find((part) => part.type === "hour")?.value) * 3600 +
    Number(parts.find((part) => part.type === "minute")?.value) * 60 +
    Number(parts.find((part) => part.type === "second")?.value)

  return hours.some((interval) => {
    const [openHour, openMinute, openSecond = 0] = interval.opensAt.split(":").map(Number)
    const [closeHour, closeMinute, closeSecond = 0] = interval.closesAt.split(":").map(Number)
    const opens = openHour * 3600 + openMinute * 60 + openSecond
    const closes = closeHour * 3600 + closeMinute * 60 + closeSecond

    if (closes < opens) {
      return (
        (interval.weekday === weekday && seconds >= opens) ||
        ((interval.weekday + 1) % 7 === weekday && seconds < closes)
      )
    }

    return interval.weekday === weekday && seconds >= opens && seconds < closes
  })
}
