"use client"

import { useMemo } from "react"
import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import { useActiveSection } from "@/hooks/useActiveSection"
import { cn } from "@/lib/utils"
import type { ILegalSection } from "@/types/legal"

interface IProps {
  sections: ILegalSection[]
}

const LegalTableOfContents = ({ sections }: IProps): ReactElement => {
  const t = useTranslations("Information")
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections])
  const { activeSection, navigateToSection } = useActiveSection(sectionIds)

  return (
    <nav aria-label={t("contents")}>
      <ul className="space-y-2">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={navigateToSection}
              aria-current={activeSection === section.id ? "location" : undefined}
              className={cn(
                "block w-fit rounded-md px-3 py-2 text-sm transition-colors duration-200 focus-visible:outline-2 motion-reduce:transition-none",
                activeSection === section.id
                  ? "bg-category-selected font-medium text-primary-foreground hover:bg-category-selected-hover"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default LegalTableOfContents
