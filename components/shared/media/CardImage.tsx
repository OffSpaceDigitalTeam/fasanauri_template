import Image from "next/image"
import type { ReactElement } from "react"

import placeholderFood from "@/assets/images/placeholder_food.webp"

interface IProps {
  imageURL: string
  alt: string
  sizes: string
  eager?: boolean
}

const CardImage = ({ imageURL, alt, sizes, eager = false }: IProps): ReactElement => {
  // the shared placeholder is also the above fold image, keep its loading policy consistent.
  const loadImmediately = eager || imageURL === placeholderFood.src

  return (
    <span className="media-zoom pointer-events-none absolute inset-0">
      <Image
        src={imageURL}
        unoptimized={imageURL.startsWith("https://")}
        referrerPolicy="no-referrer"
        alt={alt}
        fill
        sizes={sizes}
        loading={loadImmediately ? "eager" : "lazy"}
        draggable={false}
        className="object-cover"
      />
    </span>
  )
}

export default CardImage
