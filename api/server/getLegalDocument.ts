import "server-only"

import { connection } from "next/server"

import { getMockLegalDocument } from "@/api/mock/legal/getMockLegalDocument"
import type { ILegalDocument, TLegalKind } from "@/types/legal"
import type { TLocale } from "@/types/locale"

// replace the fixture query with the actual backend operation once its legal content contract is ready.
export const getLegalDocument = async (
  kind: TLegalKind,
  locale: TLocale
): Promise<ILegalDocument> => {
  await connection()

  return getMockLegalDocument(kind, locale)
}
