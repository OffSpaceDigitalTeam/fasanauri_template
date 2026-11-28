"use client"

import { useRef, useState } from "react"
import type { DragEventHandler } from "react"
interface IReturn {
  active: boolean
  handlers: {
    onDragEnter: DragEventHandler<HTMLDivElement>
    onDragOver: DragEventHandler<HTMLDivElement>
    onDragLeave: DragEventHandler<HTMLDivElement>
    onDrop: DragEventHandler<HTMLDivElement>
  }
}

export const useProductImageDrop = (
  disabled: boolean,
  onFiles: (files: FileList) => void
): IReturn => {
  const depth = useRef(0)
  const [dragging, setDragging] = useState(false)

  const onDragEnter: DragEventHandler<HTMLDivElement> = (event) => {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault()
      depth.current++
      setDragging(true)
    }
  }

  const onDragOver: DragEventHandler<HTMLDivElement> = (event) => {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault()
      event.dataTransfer.dropEffect = disabled ? "none" : "copy"
    }
  }

  const onDragLeave = (): void => {
    depth.current = Math.max(0, depth.current - 1)
    setDragging(depth.current > 0)
  }

  const onDrop: DragEventHandler<HTMLDivElement> = (event) => {
    event.preventDefault()
    depth.current = 0
    setDragging(false)
    onFiles(event.dataTransfer.files)
  }

  return {
    active: dragging && !disabled,
    handlers: { onDragEnter, onDragOver, onDragLeave, onDrop },
  }
}
