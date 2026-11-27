import type { ReactElement } from "react"
import { getLocale } from "next-intl/server"

import { getLegalDocument } from "@/api/server/getLegalDocument"
import LegalArticle from "@/components/shared/legal/LegalArticle"
import type { TLegalKind } from "@/types/legal"

interface IProps {
  kind: TLegalKind
}

const LegalContent = async ({ kind }: IProps): Promise<ReactElement> => {
  const locale = await getLocale()
  const document = await getLegalDocument(kind, locale)

  return <LegalArticle document={document} />
}

export default LegalContent
