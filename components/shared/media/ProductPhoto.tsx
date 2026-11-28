import type { ReactElement } from "react"
import { ImageOff } from "lucide-react"
import placeholderFood from "@/assets/images/placeholder_food.webp"
import CardImage from "@/components/shared/media/CardImage"
import ImageViewer from "@/components/shared/media/ImageViewer"

interface IProps {
  imageURL: string | null
  alt?: string
  sizes: string
  eager?: boolean
  viewerTitle?: string
  className?: string
}

const ProductPhoto = ({
  imageURL,
  alt = "",
  sizes,
  eager,
  viewerTitle,
  className,
}: IProps): ReactElement => {
  // cart records from earlier versions can still contain the food placeholder path.
  const photo =
    imageURL &&
    imageURL !== placeholderFood.src &&
    !imageURL.startsWith("/_next/static/media/placeholder_food.")
      ? imageURL
      : null

  const content = photo ? (
    <CardImage
      imageURL={photo}
      alt={alt}
      sizes={sizes}
      eager={eager}
    />
  ) : (
    <span
      aria-hidden="true"
      data-missing-product-photo
      className="absolute inset-0 grid place-items-center bg-muted text-muted-foreground"
    >
      <ImageOff
        className="size-1/3 max-h-12 max-w-12"
        strokeWidth={1.5}
      />
    </span>
  )

  if (photo && viewerTitle) {
    return (
      <ImageViewer
        imageURL={photo}
        title={viewerTitle}
        alt={alt}
        className={className}
      >
        {content}
      </ImageViewer>
    )
  }

  return className ? <div className={className}>{content}</div> : content
}

export default ProductPhoto
