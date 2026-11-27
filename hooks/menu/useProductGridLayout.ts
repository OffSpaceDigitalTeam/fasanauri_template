"use client"

import { useEffect, useRef, useState } from "react"
import type { RefObject } from "react"

interface IReturn {
  container: RefObject<HTMLDivElement | null>
  columns: number
  width: number
  offset: number
  measured: boolean
}

export const useProductGridLayout = (): IReturn => {
  const container = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState({ columns: 1, width: 360, offset: 0, measured: false })

  useEffect(() => {
    const measure = (): void => {
      if (!container.current) {
        return
      }

      // matches the tailwind grid breakpoints rather than the narrower content width.
      const columns =
        window.innerWidth >= 1280
          ? 4
          : window.innerWidth >= 1024
            ? 3
            : window.innerWidth >= 640
              ? 2
              : 1

      const rect = container.current.getBoundingClientRect()
      const next = { columns, width: rect.width, offset: rect.top + window.scrollY, measured: true }
      setLayout((current) =>
        current.measured &&
        current.columns === next.columns &&
        current.width === next.width &&
        current.offset === next.offset
          ? current
          : next
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)

    if (container.current) {
      observer.observe(container.current)
    }

    window.addEventListener("resize", measure)

    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [])

  return { container, ...layout }
}
