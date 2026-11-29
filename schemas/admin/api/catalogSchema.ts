import { z } from "zod"
import { ADMIN_ITEM_BATCH_SIZE } from "@/constants/admin/catalogPagination"
import { publicProductImageURLSchema } from "@/schemas/api/publicProductImageURLSchema"
import { imageUploadFailureSchema } from "@/schemas/admin/api/imageUploadFailureSchema"

const uuid = z.uuid()
const integer = z.number().int().min(0).max(2_147_483_647)
const label = z.string().trim().min(1).max(200)
const text = z.strictObject({ name: label, description: z.string().trim().max(4000).nullable() })

export const labelTranslationsSchema = z.strictObject({ ka: label, en: label, ru: label })
const translations = z.strictObject({ ka: text, en: text, ru: text })

export const itemWriteSchema = z.strictObject({
  categoryId: uuid,
  priceMinor: integer,
  imageKey: z.string().trim().min(1).max(500).nullable(),
  sortOrder: integer,
  available: z.boolean(),
  visible: z.boolean(),
  translations,
})

export const categoryWriteSchema = z.strictObject({
  sortOrder: integer,
  visible: z.boolean(),
  translations: labelTranslationsSchema,
})
export const categoryUpdateSchema = categoryWriteSchema.extend({
  removeImage: z.literal(true).optional(),
})

export const adminItemSchema = itemWriteSchema.extend({
  id: uuid,
  translations: translations.partial(),
  groupIds: z.array(uuid),
  imageURL: publicProductImageURLSchema.nullable().optional(),
})
export const offspaceAdminItemSchema = adminItemSchema
  .omit({ imageURL: true })
  .extend({ imageUrl: publicProductImageURLSchema.nullable().optional() })
  .transform(({ imageUrl, ...item }) => ({ ...item, imageURL: imageUrl ?? null }))

const category = categoryWriteSchema.extend({
  id: uuid,
  translations: labelTranslationsSchema.partial(),
  imageKey: itemWriteSchema.shape.imageKey.optional(),
  imageURL: publicProductImageURLSchema.nullable().optional(),
})

const offspaceCategory = category
  .omit({ imageURL: true })
  .extend({ imageUrl: publicProductImageURLSchema.nullable().optional() })
  .transform(({ imageUrl, ...record }) => ({ ...record, imageURL: imageUrl ?? null }))

export const modifierGroupSchema = z
  .object({
    id: uuid,
    minSelections: integer,
    maxSelections: integer,
    translations: labelTranslationsSchema.partial(),
  })
  .refine(({ minSelections, maxSelections }) => minSelections <= maxSelections)
export const modifierGroupWriteSchema = z
  .strictObject({
    minSelections: integer,
    maxSelections: integer,
    translations: labelTranslationsSchema,
  })
  .refine(({ minSelections, maxSelections }) => minSelections <= maxSelections, {
    path: ["maxSelections"],
  })
export const modifierOptionWriteSchema = z.strictObject({
  priceDeltaTetri: integer,
  sortOrder: integer,
  available: z.boolean(),
  translations: labelTranslationsSchema,
})
export const modifierOptionSchema = modifierOptionWriteSchema.extend({
  id: uuid,
  groupId: uuid,
  translations: labelTranslationsSchema.partial(),
})
export const menuSummarySchema = z.object({ id: uuid, internalName: label, active: z.boolean() })
export const menuOverviewSchema = menuSummarySchema.extend({
  locales: z.array(z.object({ tag: z.enum(["ka", "en", "ru"]), enabled: z.boolean() })),
  categories: z.array(category),
})
export const offspaceMenuOverviewSchema = menuOverviewSchema.extend({
  categories: z.array(offspaceCategory),
})
export const menuSchema = menuOverviewSchema.extend({
  categories: z.array(category.extend({ items: z.array(adminItemSchema) })),
  modifierGroups: z.array(modifierGroupSchema),
})
export const restaurantSchema = z.object({ id: uuid, slug: label, displayName: label })
export const adminMembershipSchema = z.object({
  restaurantId: uuid,
  userId: uuid,
  role: z.enum(["owner", "staff"]),
})
export const locationSummarySchema = z.object({
  id: uuid,
  name: label,
  pickupAddress: z.string(),
  latitude: z.string(),
  longitude: z.string(),
  deliveryRadiusMeters: integer,
  timezone: z.string(),
  woltVenueId: z.string().nullable(),
  active: z.boolean(),
  menuId: uuid.nullable(),
  defaultLocale: z.enum(["ka", "en", "ru"]).nullable(),
  hours: z.array(z.object({ weekday: integer, opensAt: z.string(), closesAt: z.string() })),
})
export const availabilityOverrideSchema = z.object({ itemId: uuid, available: z.boolean() })
export const locationSchema = locationSummarySchema.extend({
  itemAvailabilityOverrides: z.array(availabilityOverrideSchema),
})
export const itemPaginationSchema = z.object({
  limit: z.literal(ADMIN_ITEM_BATCH_SIZE),
  offset: integer,
  hasMore: z.boolean(),
})
export const adminItemPageSchema = z.object({
  items: z.array(adminItemSchema).max(ADMIN_ITEM_BATCH_SIZE),
  pagination: itemPaginationSchema,
})
export const offspaceAdminItemPageSchema = adminItemPageSchema.extend({
  items: z.array(offspaceAdminItemSchema).max(ADMIN_ITEM_BATCH_SIZE),
})
export const catalogResponseSchema = z.object({
  menu: menuSchema,
  menus: z.array(menuSummarySchema),
  locations: z.array(locationSchema),
  pagination: itemPaginationSchema,
  imageUploadFailure: imageUploadFailureSchema.optional(),
  createdModificationId: uuid.optional(),
})
export const itemModificationDetailsSchema = z.object({
  shared: z.boolean(),
  options: z.array(modifierOptionSchema),
})
export const modifierMutationResponseSchema = z.object({
  menuId: uuid,
  modifierGroups: z.array(modifierGroupSchema),
  options: z.object({ groupId: uuid, items: z.array(modifierOptionSchema) }).optional(),
})
export const availabilityMutationResponseSchema = availabilityOverrideSchema.extend({
  menuId: uuid,
  locationId: uuid,
})
export const menuAvailabilityMutationResponseSchema = availabilityOverrideSchema.extend({
  menuId: uuid,
  locationIds: z.array(uuid),
})
