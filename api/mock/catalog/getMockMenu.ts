import { hasLocale } from "next-intl"

import { ApiError } from "@/api/apiError"
import seed from "@/api/mock/data/restaurant.json"
import { getMockId } from "@/api/mock/catalog/getMockId"
import { LOCALES } from "@/constants"
import { locationMenuSchema } from "@/schemas/api/locationMenuSchema"
import type { ILocationMenu } from "@/types/api/catalog"
import type { TLocale } from "@/types/locale"

// when the backend is ready, its published menu replaces this seed projection and applies location availability.
export const getMockMenu = (locationId: string, requestedLocale?: TLocale): ILocationMenu => {
  const location = seed.locations.find(
    (item) => item.active && getMockId(`location/${item.key}`) === locationId
  )

  const menu = seed.menus.find((item) => item.active && item.key === location?.menuKey)

  if (!location || !menu) {
    throw new ApiError(404, "Location menu unavailable")
  }

  if (!hasLocale(LOCALES, location.defaultLocale)) {
    throw new ApiError(503, "Invalid menu locale")
  }

  const locale = requestedLocale ?? location.defaultLocale

  return locationMenuSchema.parse({
    locationId,
    locationName: location.name,
    menuId: getMockId(`menu/${menu.key}`),
    locale,
    defaultLocale: location.defaultLocale,
    categories: menu.categories
      .filter((category) => category.visible)
      .map((category, categoryIndex) => ({
        id: getMockId(`category/${category.key}`),
        name: category.translations[locale],
        sortOrder: categoryIndex,
        items: category.items
          .filter(
            (item) =>
              item.visible &&
              (location.availabilityOverrides.find((override) => override.itemKey === item.key)
                ?.available ??
                item.available)
          )
          .map((item, itemIndex) => ({
            id: getMockId(`item/${item.key}`),
            ...item.translations[locale],
            priceMinor: item.priceTetri,
            imageKey: item.imageKey,
            sortOrder: itemIndex,
            modifierGroups: item.modifierGroupKeys.map((key, groupIndex) => {
              const group = menu.modifierGroups.find((candidate) => candidate.key === key)

              if (!group) {
                throw new ApiError(503, "Incomplete menu")
              }

              return {
                id: getMockId(`group/${group.key}`),
                name: group.translations[locale],
                minSelections: group.minSelections,
                maxSelections: group.maxSelections,
                sortOrder: groupIndex,
                options: group.options
                  .filter((option) => option.available)
                  .map((option, optionIndex) => ({
                    id: getMockId(`option/${option.key}`),
                    name: option.translations[locale],
                    priceDeltaTetri: option.priceDeltaTetri,
                    sortOrder: optionIndex,
                  })),
              }
            }),
          })),
      })),
  })
}
