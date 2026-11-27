import { z } from "zod"

import { LOCALES } from "@/constants/locales"

const optionSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  priceDeltaTetri: z.number().int().nonnegative(),
  sortOrder: z.number().int().nonnegative(),
})

const groupSchema = z
  .object({
    id: z.uuid(),
    name: z.string().min(1),
    minSelections: z.number().int().nonnegative(),
    maxSelections: z.number().int().nonnegative(),
    sortOrder: z.number().int().nonnegative(),
    options: z.array(optionSchema),
  })
  .refine(
    (group) =>
      group.maxSelections >= group.minSelections && group.options.length >= group.minSelections
  )

const itemFields = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  description: z.string().nullable(),
  priceMinor: z.number().int().nonnegative(),
  imageKey: z.string().nullable(),
  sortOrder: z.number().int().nonnegative(),
})

const categoryFields = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  sortOrder: z.number().int().nonnegative(),
})

const menuFields = z.object({
  locationId: z.uuid(),
  locationName: z.string().min(1),
  menuId: z.uuid(),
  locale: z.enum(LOCALES),
  defaultLocale: z.enum(LOCALES),
})

export const menuItemSummarySchema = itemFields.extend({ categoryId: z.uuid() })
export const menuItemSchema = menuItemSummarySchema.extend({ modifierGroups: z.array(groupSchema) })
export const locationMenuOverviewSchema = menuFields.extend({ categories: z.array(categoryFields) })
export const locationMenuSchema = menuFields.extend({
  categories: z.array(
    categoryFields.extend({
      items: z.array(itemFields.extend({ modifierGroups: z.array(groupSchema) })),
    })
  ),
})
