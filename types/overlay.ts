export type TOverlayKind = "dialog" | "sheet"

export interface IPageOverlay {
  id: string
  kind: TOverlayKind
  dismiss: () => void
}
