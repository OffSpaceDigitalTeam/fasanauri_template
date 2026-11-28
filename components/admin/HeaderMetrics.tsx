"use client"

import { useLayoutEffect } from "react"

const HeaderMetrics = (): null => {
  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-admin-header]")

    if (!header) {
      return
    }

    const update = (): void =>
      document.documentElement.style.setProperty("--site-header-height", `${header.offsetHeight}px`)

    update()
    const observer = new ResizeObserver(update)
    observer.observe(header)

    return () => {
      observer.disconnect()
      document.documentElement.style.removeProperty("--site-header-height")
    }
  }, [])

  return null
}

export default HeaderMetrics
