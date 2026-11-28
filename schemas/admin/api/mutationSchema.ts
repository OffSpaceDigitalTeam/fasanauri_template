import { z } from "zod"
import {
  itemWriteSchema,
  categoryWriteSchema,
  categoryUpdateSchema,
  modifierGroupWriteSchema,
  modifierOptionWriteSchema,
} from "@/schemas/admin/api/catalogSchema"

const scope = { menuId: z.uuid() }

export const mutationSchema = z.discriminatedUnion("operation", [
  z.strictObject({ ...scope, operation: z.literal("createItem"), data: itemWriteSchema }),
  z.strictObject({
    ...scope,
    operation: z.literal("updateItem"),
    itemId: z.uuid(),
    data: itemWriteSchema,
    applyAvailabilityToLocations: z.boolean().optional(),
    keepImage: z.literal(true).optional(),
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("visibility"),
    itemId: z.uuid(),
    visible: z.boolean(),
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("availability"),
    itemId: z.uuid(),
    locationId: z.uuid(),
    available: z.boolean(),
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("menuAvailability"),
    itemId: z.uuid(),
    available: z.boolean(),
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("itemModifierGroups"),
    itemId: z.uuid(),
    groupIds: z
      .array(z.uuid())
      .max(100)
      .refine((ids) => new Set(ids).size === ids.length),
  }),
  z.strictObject({ ...scope, operation: z.literal("createCategory"), data: categoryWriteSchema }),
  z.strictObject({
    ...scope,
    operation: z.literal("createModifierGroup"),
    data: modifierGroupWriteSchema,
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("updateModifierGroup"),
    groupId: z.uuid(),
    data: modifierGroupWriteSchema,
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("createModifierOption"),
    groupId: z.uuid(),
    data: modifierOptionWriteSchema,
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("updateModifierOption"),
    groupId: z.uuid(),
    optionId: z.uuid(),
    data: modifierOptionWriteSchema,
  }),
  z.strictObject({
    ...scope,
    operation: z.literal("updateCategory"),
    categoryId: z.uuid(),
    data: categoryUpdateSchema,
  }),
])
