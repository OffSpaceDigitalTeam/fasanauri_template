import type { TLocale } from "@/types/locale"

export type TLegalKind = "terms" | "privacy"

export interface ILegalSection {
  id: string
  title: string
  paragraphs: string[]
}

export interface ILegalDocument {
  kind: TLegalKind
  locale: TLocale
  title: string
  sections: ILegalSection[]
}

export interface ISectionObserver {
  navigateToSection: (sectionId: string) => boolean
  dispose: () => void
}
