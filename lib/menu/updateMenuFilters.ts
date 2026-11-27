import type { IMenuFilters } from "@/types/menu/menu"

export const updateMenuFilters = (
  changes: Partial<Pick<IMenuFilters, "category" | "search">>,
  mode: "push" | "replace" = "replace"
): void => {
  const current = new URLSearchParams(window.location.search)
  const next = new URLSearchParams(current)

  for (const [key, value] of Object.entries(changes)) {
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
  }

  if (next.toString() === current.toString()) {
    return
  }

  if ("category" in changes || "search" in changes) {
    next.delete("page")
  }

  const url = `${window.location.pathname}${next.size ? `?${next}` : ""}`

  if (mode === "push") {
    window.history.pushState(null, "", url)
  } else {
    window.history.replaceState(null, "", url)
  }

  window.scrollTo({ top: 0, behavior: "instant" })
}
