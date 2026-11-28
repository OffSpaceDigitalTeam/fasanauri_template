import { flushSync } from "react-dom"

let transitionTimer: number | undefined
let viewTransition: ViewTransition | undefined

// applies one color transition policy while preserving normal component motion afterwards.
export const transitionTheme = (apply: () => void): void => {
  const root = document.documentElement

  if (transitionTimer !== undefined) {
    window.clearTimeout(transitionTimer)
    transitionTimer = undefined
  }

  viewTransition?.skipTransition()

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("theme-changing")
    apply()
    void window.getComputedStyle(document.body).color
    root.classList.remove("theme-changing")

    return
  }

  if (typeof document.startViewTransition === "function") {
    // captures one frame for each palette so nested controls share the same fade.
    root.classList.remove("theme-changing")
    root.classList.add("theme-crossfade")
    const current = document.startViewTransition(() => flushSync(apply))
    viewTransition = current

    const finish = (): void => {
      if (viewTransition === current) {
        root.classList.remove("theme-crossfade")
        viewTransition = undefined
      }
    }

    void current.ready.catch(() => undefined)
    void current.finished.then(finish, finish)

    return
  }

  root.classList.add("theme-changing")
  void window.getComputedStyle(document.body).color
  apply()
  transitionTimer = window.setTimeout(() => {
    root.classList.remove("theme-changing")
    transitionTimer = undefined
  }, 250)
}
