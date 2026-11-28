import type { ReactElement } from "react"
import { LayoutGrid } from "lucide-react"

import CardImage from "@/components/shared/media/CardImage"
import { cn } from "@/lib/utils"

interface IProps {
  imageURL?: string | null
  sizes: string
  selected: boolean
  eager?: boolean
  className?: string
}

const CategoryThumbnail = ({
  imageURL,
  sizes,
  selected,
  eager,
  className,
}: IProps): ReactElement => {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden",
        !imageURL &&
          (selected
            ? "bg-primary-foreground/10 text-primary-foreground"
            : "bg-background/75 text-muted-foreground"),
        className
      )}
    >
      {imageURL ? (
        <CardImage
          imageURL={imageURL}
          alt=""
          sizes={sizes}
          eager={eager}
        />
      ) : (
        <LayoutGrid
          aria-hidden="true"
          className="size-2/5"
        />
      )}
    </span>
  )
}

export default CategoryThumbnail
