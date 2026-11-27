import documents from "@/api/mock/data/legalDocuments.json"
import { legalDocumentSchema } from "@/schemas/api/legalDocumentSchema"
import type { ILegalDocument, TLegalKind } from "@/types/legal"
import type { TLocale } from "@/types/locale"

// localized records stand in for database content until the backend provides a legal content contract.
export const getMockLegalDocument = (kind: TLegalKind, locale: TLocale): ILegalDocument => {
  return legalDocumentSchema.parse(documents[locale][kind])
}
