import { z } from "zod"

import { LOCALES } from "@/constants/locales"
import { publicProductImageURLSchema } from "@/schemas/api/publicProductImageURLSchema"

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
  imageURL: publicProductImageURLSchema.nullable().optional(),
  sortOrder: z.number().int().nonnegative(),
})

const categoryFields = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  imageURL: publicProductImageURLSchema.nullable().optional(),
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
const imageFromOffspace = { imageUrl: publicProductImageURLSchema.nullable().optional() }

export const offspaceMenuItemSummarySchema = menuItemSummarySchema
  .omit({ imageURL: true })
  .extend(imageFromOffspace)
  .transform(({ imageUrl, ...item }) => ({ ...item, imageURL: imageUrl ?? null }))
export const offspaceMenuItemSchema = menuItemSchema
  .omit({ imageURL: true })
  .extend(imageFromOffspace)
  .transform(({ imageUrl, ...item }) => ({ ...item, imageURL: imageUrl ?? null }))
const offspaceCategory = categoryFields
  .omit({ imageURL: true })
  .extend(imageFromOffspace)
  .transform(({ imageUrl, ...category }) => ({ ...category, imageURL: imageUrl ?? null }))

export const offspaceLocationMenuOverviewSchema = menuFields.extend({
  categories: z.array(offspaceCategory),
})
export const locationMenuSchema = menuFields.extend({
  categories: z.array(
    categoryFields.extend({
      items: z.array(itemFields.extend({ modifierGroups: z.array(groupSchema) })),
    })
  ),
})
