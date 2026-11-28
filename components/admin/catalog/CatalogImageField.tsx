"use client"

import { useEffect, useId, useState } from "react"
import type { ChangeEvent, ReactElement } from "react"
import { useTranslations } from "next-intl"
import { Upload } from "lucide-react"

import ProductPhoto from "@/components/shared/media/ProductPhoto"
import RemoveCatalogImageButton from "@/components/admin/catalog/RemoveCatalogImageButton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PRODUCT_IMAGE_ACCEPT } from "@/constants/admin/productImage"
import { useProductImageDrop } from "@/hooks/admin/useProductImageDrop"
import type { useCatalogImageDraft } from "@/hooks/admin/useCatalogImageDraft"
import { cn } from "@/lib/utils"

interface IProps {
  hasImage: boolean
  imageURL: string | null
  photo: ReturnType<typeof useCatalogImageDraft>
  name?: string
  kind?: "product" | "category"
  disabled: boolean
}

const CatalogImageField = ({
  hasImage,
  imageURL,
  photo,
  name,
  kind = "product",
  disabled,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const inputId = useId()
  const hintId = useId()
  const errorId = useId()
  const [preview, setPreview] = useState<{ file: File; url: string | null } | null>(null)
  const { file, checking, select, clear, remove } = photo

  useEffect(() => {
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreview({ file, url: reader.result })
      }
    }

    reader.onerror = () => setPreview({ file, url: null })
    reader.readAsDataURL(file)

    return () => reader.abort()
  }, [file])

  const selectedPreview = file && preview?.file === file ? preview : null
  const previewURL = selectedPreview?.url ?? imageURL
  const error = photo.error ?? (selectedPreview?.url === null ? "imageRead" : undefined)
  const imageLabel = t(kind === "category" ? "categoryImage" : "productImage")

  const selectFiles = (files: FileList | null): void => {
    if (!disabled && files?.length) {
      void select(files)
    }
  }

  const chooseImage = (event: ChangeEvent<HTMLInputElement>): void => {
    selectFiles(event.currentTarget.files)
    event.currentTarget.value = ""
  }

  const clearImage = (): void => {
    setPreview(null)
    clear()
  }

  const { active: dropActive, handlers } = useProductImageDrop(disabled, selectFiles)

  return (
    <div
      data-admin-product-media={kind === "product" || undefined}
      data-admin-category-media={kind === "category" || undefined}
      data-drop-active={dropActive || undefined}
      aria-busy={checking}
      className={cn(
        "relative isolate h-(--product-image-height) overflow-hidden bg-muted",
        kind === "category" && "min-h-44 rounded-xl border"
      )}
      {...handlers}
    >
      <ProductPhoto
        imageURL={previewURL}
        alt={file ? t("imagePreview") : imageLabel}
        viewerTitle={name || imageLabel}
        className="absolute inset-0 h-full w-full"
        eager
        sizes="(max-width: 767px) 100vw, 36rem"
      />
      <div className="absolute inset-x-3 bottom-3 z-10 w-fit max-w-[calc(100%_-_1.5rem)] space-y-1.5 rounded-lg border bg-popover p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            id={inputId}
            type="file"
            accept={PRODUCT_IMAGE_ACCEPT}
            className="peer sr-only"
            onChange={chooseImage}
            disabled={disabled}
            aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            aria-invalid={Boolean(error)}
          />
          <Label
            htmlFor={inputId}
            className="inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-lg border bg-background px-2.5 no-underline hover:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-disabled:pointer-events-none peer-disabled:opacity-50"
          >
            <Upload
              aria-hidden="true"
              className="size-4"
            />
            {t("chooseImage")}
          </Label>
          {file ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearImage}
              disabled={disabled}
            >
              {t("clearSelectedImage")}
            </Button>
          ) : (
            hasImage && (
              <RemoveCatalogImageButton
                onRemove={remove}
                disabled={disabled}
              />
            )
          )}
        </div>
        <p
          id={hintId}
          className="text-xs text-muted-foreground no-underline"
        >
          {t("imageDropHint")} {t("imageHint")}
        </p>
        {file && (
          <p
            className="truncate text-xs"
            aria-live="polite"
          >
            {file.name}
          </p>
        )}
        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-xs text-destructive"
          >
            {t(error)}
          </p>
        )}
        {!file && hasImage && !previewURL && (
          <p className="text-xs text-muted-foreground">{t("imageRetained")}</p>
        )}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-1 z-20 grid place-items-center rounded-lg border-2 border-dashed border-primary bg-background/80 px-4 text-center text-sm font-semibold opacity-0 transition-opacity motion-reduce:transition-none",
          dropActive && "opacity-100"
        )}
      >
        {t("imageDropActive")}
      </div>
    </div>
  )
}

export default CatalogImageField
