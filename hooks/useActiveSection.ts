"use client"

import { useEffect, useRef, useState } from "react"
import type { MouseEvent } from "react"

import { observeSections } from "@/lib/legal/observeSections"
import type { ISectionObserver } from "@/types/legal"

interface IReturn {
  activeSection: string
  navigateToSection: (event: MouseEvent<HTMLAnchorElement>) => void
}

export const useActiveSection = (sectionIds: readonly string[]): IReturn => {
  const [activeSection, setActiveSection] = useState(sectionIds[0] ?? "")
  const observer = useRef<ISectionObserver | null>(null)
  useEffect(() => {
    const subscription = observeSections(sectionIds, setActiveSection)
    observer.current = subscription

    return () => {
      subscription.dispose()
      observer.current = null
    }
  }, [sectionIds])

  const navigateToSection = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    if (observer.current?.navigateToSection(event.currentTarget.hash.slice(1))) {
      event.preventDefault()
    }
  }

  return { activeSection, navigateToSection }
}
