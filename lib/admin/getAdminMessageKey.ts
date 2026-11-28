import { getLocaleMessages } from "@/lib/i18n/getLocaleMessages"

type TAdminMessageKey = keyof ReturnType<typeof getLocaleMessages>["Admin"]

const isAdminMessageKey = (value: string): value is TAdminMessageKey =>
  Object.hasOwn(getLocaleMessages("en").Admin, value)

export const getAdminMessageKey = (
  value: string,
  fallback: TAdminMessageKey = "apiUnavailable"
): TAdminMessageKey => (isAdminMessageKey(value) ? value : fallback)
