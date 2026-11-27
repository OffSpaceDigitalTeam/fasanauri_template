import { z } from "zod"

import { LOCALES } from "@/constants/locales"

export const legalDocumentSchema = z.object({
  kind: z.enum(["terms", "privacy"]),
  locale: z.enum(LOCALES),
  title: z.string().min(1),
  sections: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z][a-z0-9-]*$/),
        title: z.string().min(1),
        paragraphs: z.array(z.string().min(1)).min(1),
      })
    )
    .min(1)
    .refine((sections) => new Set(sections.map((section) => section.id)).size === sections.length),
})
