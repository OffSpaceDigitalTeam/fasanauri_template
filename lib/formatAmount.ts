import type { TLocale } from "@/types/locale"

export const formatAmount = (priceMinor: number, locale: TLocale): string => {
  const georgian = locale === "ka"
  // pins georgian separators across server and browser locale data versions.
  const amount = new Intl.NumberFormat(georgian ? "en-US" : locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: georgian ? "min2" : "auto",
  }).format(priceMinor / 100)

  return georgian
    ? amount.replace(/[.,]/g, (delimiter) => (delimiter === "." ? "," : "\u00a0"))
    : amount
}
