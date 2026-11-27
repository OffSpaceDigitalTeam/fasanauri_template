import { z } from "zod"

const timeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/)

export const locationSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  pickupAddress: z.string(),
  latitude: z
    .string()
    .refine(
      (value) =>
        value.trim() !== "" && Number.isFinite(Number(value)) && Math.abs(Number(value)) <= 90
    ),
  longitude: z
    .string()
    .refine(
      (value) =>
        value.trim() !== "" && Number.isFinite(Number(value)) && Math.abs(Number(value)) <= 180
    ),
  deliveryRadiusMeters: z.number().int().positive(),
  timezone: z.string().refine((value) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: value })

      return true
    } catch {
      return false
    }
  }),
  hours: z.array(
    z.object({ weekday: z.number().int().min(0).max(6), opensAt: timeSchema, closesAt: timeSchema })
  ),
})
