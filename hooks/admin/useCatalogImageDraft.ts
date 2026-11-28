"use client"

import { useRef, useState } from "react"
import { normalizeProductImage } from "@/lib/admin/products/normalizeProductImage"

interface IDraft {
  file?: File
  removed: boolean
  checking: boolean
  error?: "imageSize" | "imageType" | "imageRead" | "imageSingleFile"
}

interface IReturn extends IDraft {
  getRevision: () => number
  select: (files: FileList | null) => Promise<void>
  clear: () => void
  remove: () => void
}

export const useCatalogImageDraft = (file: File | undefined, removed: boolean): IReturn => {
  const revision = useRef(0)
  const [draft, setDraft] = useState<IDraft>({ file, removed, checking: false })

  const select = async (files: FileList | null): Promise<void> => {
    if (!files?.length) {
      return
    }

    const currentRevision = ++revision.current

    if (files.length !== 1) {
      setDraft((current) => ({ ...current, checking: false, error: "imageSingleFile" }))

      return
    }

    setDraft((current) => ({ ...current, checking: true, error: undefined }))
    const result = await normalizeProductImage(files[0])

    if (revision.current === currentRevision) {
      setDraft((current) =>
        "file" in result
          ? { file: result.file, removed: false, checking: false }
          : { ...current, checking: false, error: result.error }
      )
    }
  }

  const clear = (): void => {
    revision.current++
    setDraft((current) => ({ removed: current.removed, checking: false }))
  }

  const remove = (): void => {
    revision.current++
    setDraft({ removed: true, checking: false })
  }

  return { ...draft, select, clear, remove, getRevision: () => revision.current }
}
