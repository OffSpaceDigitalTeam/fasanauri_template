import type { ReactElement } from "react"

import LegalTableOfContents from "@/components/shared/legal/LegalTableOfContents"
import PageBreadcrumbs from "@/components/shared/navigation/PageBreadcrumbs"
import type { ILegalDocument } from "@/types/legal"

interface IProps {
  document: ILegalDocument
}

const LegalArticle = ({ document }: IProps): ReactElement => {
  return (
    <main
      id="main-content"
      className="site-container py-10"
    >
      <div className="mb-6">
        <PageBreadcrumbs current={document.title} />
      </div>
      <div className="grid items-start gap-8 md:grid-cols-[12rem_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
        <aside className="md:sticky md:top-28 md:max-h-[calc(100svh-8rem)] md:overflow-y-auto">
          <h1 className="mb-6 text-2xl font-semibold wrap-break-word">{document.title}</h1>
          <LegalTableOfContents sections={document.sections} />
        </aside>
        <article className="w-full max-w-3xl space-y-12 lg:col-start-2 lg:justify-self-center">
          {document.sections.map((section) => (
            <section
              id={section.id}
              key={section.id}
              tabIndex={-1}
              className="scroll-mt-28 space-y-5"
            >
              <h2 className="text-xl font-semibold">{section.title}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="leading-8 text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </main>
  )
}

export default LegalArticle
