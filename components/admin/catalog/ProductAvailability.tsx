import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"

interface IProps {
  available: boolean
  className?: string
  size?: "sm" | "default"
}

const ProductAvailability = ({ available, className, size = "sm" }: IProps): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-full font-medium",
        size === "sm" ? "px-1.5 py-0.5 text-[10px] leading-3" : "px-2 py-1 text-xs",
        available ? "bg-emerald-700 text-white" : "bg-muted text-muted-foreground",
        className
      )}
    >
      {t(available ? "available" : "unavailable")}
    </span>
  )
}

export default ProductAvailability
