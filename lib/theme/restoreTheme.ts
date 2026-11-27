import type { IThemeStore } from "@/types/theme"

export const restoreTheme = (store: IThemeStore): void => {
  let theme = store.theme

  try {
    const saved = localStorage.getItem("theme")

    if (saved === "dark" || saved === "light") {
      theme = saved
    }
  } catch {
    // preserves the current appearance when browser storage is unavailable.
  }

  store.setTheme(theme)
}
