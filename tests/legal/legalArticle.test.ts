import assert from "node:assert/strict"
import { test } from "node:test"
import { createElement } from "react"
import type { ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"

import { getMockLegalDocument } from "@/api/mock/legal/getMockLegalDocument"
import LegalArticle from "@/components/shared/legal/LegalArticle"
import { LOCALES } from "@/constants"
import { getLocaleMessages } from "@/lib/i18n/getLocaleMessages"
import type { TLegalKind } from "@/types/legal"

test("terms and privacy render their fetched sections and matching contents links in every locale", () => {
  const kinds: TLegalKind[] = ["terms", "privacy"]

  for (const locale of LOCALES) {
    for (const kind of kinds) {
      const document = getMockLegalDocument(kind, locale)
      document.sections.push({
        id: "additional-section",
        title: "Additional section",
        paragraphs: ["Content from the document record."],
      })
      // the intl provider requires children in its props type when rendering without jsx.
      const providerProps: ComponentProps<typeof NextIntlClientProvider> = {
        locale,
        timeZone: "Asia/Tbilisi",
        messages: getLocaleMessages(locale),
        children: createElement(LegalArticle, { document }),
      }

      const html = renderToStaticMarkup(createElement(NextIntlClientProvider, providerProps))
      assert.ok(html.includes(document.title))
      assert.equal((html.match(/<section\b/g) ?? []).length, document.sections.length)

      for (const section of document.sections) {
        assert.ok(html.includes(`id="${section.id}"`))
        assert.ok(html.includes(`href="#${section.id}"`))
        assert.ok(html.includes(section.title))
        assert.ok(section.paragraphs.every((paragraph) => html.includes(paragraph)))
      }
    }
  }
})
