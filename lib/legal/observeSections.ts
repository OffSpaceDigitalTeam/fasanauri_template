import type { ISectionObserver } from "@/types/legal"

export const observeSections = (
  sectionIds: readonly string[],
  onActiveChange: (sectionId: string) => void
): ISectionObserver => {
  let frame: number | null = null
  let pendingSection: string | null = null
  let settleTimer: ReturnType<typeof setTimeout> | undefined

  const update = (): void => {
    frame = null

    if (pendingSection) {
      return
    }

    let current = sectionIds[0] ?? ""

    for (const id of sectionIds) {
      const section = document.getElementById(id)

      // matches the section anchor offset beneath the sticky header, with a small reading margin.
      if (section && section.getBoundingClientRect().top <= 128) {
        current = id
      }
    }

    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      current = sectionIds[sectionIds.length - 1] ?? current
    }

    onActiveChange(current)
  }

  const scheduleUpdate = (): void => {
    if (frame === null) {
      frame = requestAnimationFrame(update)
    }
  }

  const finishNavigation = (): void => {
    clearTimeout(settleTimer)
    // retain the clicked destination until a later manual scroll or navigation changes the reading position.
    pendingSection = null
  }

  const handleScroll = (): void => {
    if (pendingSection) {
      clearTimeout(settleTimer)
      // older browsers without scrollend still release the lock after scrolling settles.
      settleTimer = setTimeout(finishNavigation, 160)

      return
    }

    scheduleUpdate()
  }

  const resumeManualTracking = (): void => {
    finishNavigation()
    scheduleUpdate()
  }

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
      resumeManualTracking()
    }
  }

  const navigateToSection = (sectionId: string): boolean => {
    const section = document.getElementById(sectionId)

    if (!section || !sectionIds.includes(sectionId)) {
      return false
    }

    pendingSection = sectionId
    onActiveChange(sectionId)
    const url = new URL(window.location.href)
    url.hash = sectionId

    if (url.href !== window.location.href) {
      window.history.pushState(null, "", url)
    }

    section.focus({ preventScroll: true })
    section.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    })
    clearTimeout(settleTimer)
    settleTimer = setTimeout(finishNavigation, 160)

    return true
  }

  scheduleUpdate()
  window.addEventListener("scroll", handleScroll, { passive: true })
  window.addEventListener("scrollend", finishNavigation)
  window.addEventListener("wheel", resumeManualTracking, { passive: true })
  window.addEventListener("touchstart", resumeManualTracking, { passive: true })
  window.addEventListener("pointerdown", resumeManualTracking, { passive: true })
  window.addEventListener("keydown", handleKeyDown)
  window.addEventListener("resize", resumeManualTracking)
  window.addEventListener("hashchange", resumeManualTracking)
  window.addEventListener("popstate", resumeManualTracking)

  const dispose = (): void => {
    clearTimeout(settleTimer)

    if (frame !== null) {
      cancelAnimationFrame(frame)
    }

    window.removeEventListener("scroll", handleScroll)
    window.removeEventListener("scrollend", finishNavigation)
    window.removeEventListener("wheel", resumeManualTracking)
    window.removeEventListener("touchstart", resumeManualTracking)
    window.removeEventListener("pointerdown", resumeManualTracking)
    window.removeEventListener("keydown", handleKeyDown)
    window.removeEventListener("resize", resumeManualTracking)
    window.removeEventListener("hashchange", resumeManualTracking)
    window.removeEventListener("popstate", resumeManualTracking)
  }

  return { navigateToSection, dispose }
}
