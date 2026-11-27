import type { IPageOverlay } from "@/types/overlay"

interface IOverlayStack {
  getSnapshot: () => readonly IPageOverlay[]
  subscribe: (listener: () => void) => () => void
  register: (overlay: IPageOverlay) => () => void
  dismissLatest: () => void
}

export const createOverlayStack = (): IOverlayStack => {
  let overlays: readonly IPageOverlay[] = []
  const listeners = new Set<() => void>()
  const publish = (next: readonly IPageOverlay[]): void => {
    overlays = next
    listeners.forEach((listener) => listener())
  }

  return {
    getSnapshot: () => overlays,
    subscribe: (listener) => {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    },
    register: (overlay) => {
      publish([...overlays.filter(({ id }) => id !== overlay.id), overlay])

      return () => {
        const next = overlays.filter((entry) => entry !== overlay)

        if (next.length !== overlays.length) {
          publish(next)
        }
      }
    },
    dismissLatest: () => overlays.at(-1)?.dismiss(),
  }
}
