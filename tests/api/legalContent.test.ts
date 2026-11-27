import assert from "node:assert/strict"
import { test } from "node:test"

import { getMockLegalDocument } from "@/api/mock/legal/getMockLegalDocument"
import { LOCALES } from "@/constants"
import { legalDocumentSchema } from "@/schemas/api/legalDocumentSchema"
import type { TLegalKind } from "@/types/legal"

test("both legal documents provide localized titles, ordered sections and bodies in every locale", () => {
  const kinds: TLegalKind[] = ["terms", "privacy"]

  for (const locale of LOCALES) {
    for (const kind of kinds) {
      const document = getMockLegalDocument(kind, locale)
      assert.equal(document.locale, locale)
      assert.equal(document.kind, kind)
      assert.ok(document.title.length > 0)
      assert.deepEqual(
        document.sections.map((section) => section.id),
        ["overview", "use", "information", "contact"]
      )
      assert.ok(
        document.sections.every((section) => section.title && section.paragraphs.length > 0)
      )
    }
  }

  assert.notEqual(
    getMockLegalDocument("terms", "ka").title,
    getMockLegalDocument("terms", "en").title
  )
})

test("legal queries return isolated records and reject unusable or duplicate navigation anchors", () => {
  const document = getMockLegalDocument("privacy", "en")
  document.sections[0].paragraphs[0] = "edited record"
  assert.notEqual(getMockLegalDocument("privacy", "en").sections[0].paragraphs[0], "edited record")
  assert.equal(legalDocumentSchema.safeParse({ ...document, sections: [] }).success, false)
  assert.equal(
    legalDocumentSchema.safeParse({
      ...document,
      sections: [document.sections[0], document.sections[0]],
    }).success,
    false
  )
  document.sections[0].id = "invalid anchor"
  assert.equal(legalDocumentSchema.safeParse(document).success, false)
})
