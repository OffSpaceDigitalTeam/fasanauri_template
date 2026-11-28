import type { TBackendMenu, TBackendLocation } from "@/types/admin/api/backend"
import type { ICompany } from "@/types/admin/company"

export const id = (value: number): string =>
  `00000000-0000-4000-8000-${String(value).padStart(12, "0")}`
export const translations = {
  ka: { name: "ქართული", description: null },
  en: { name: "Dish", description: "Description" },
  ru: { name: "Блюдо", description: null },
}
export const makeMenu = (): TBackendMenu => ({
  id: id(2),
  internalName: "Menu",
  active: true,
  locales: [
    { tag: "ka", enabled: true },
    { tag: "en", enabled: true },
    { tag: "ru", enabled: true },
  ],
  categories: [
    {
      id: id(3),
      sortOrder: 0,
      visible: true,
      translations: { ka: "კატეგორია", en: "Category", ru: "Категория" },
      items: [
        {
          id: id(4),
          categoryId: id(3),
          priceMinor: 1234,
          imageKey: "owned/image.webp",
          sortOrder: 7,
          available: false,
          visible: false,
          translations,
          groupIds: [id(6)],
        },
      ],
    },
  ],
  modifierGroups: [],
})
export const makeLocation = (): TBackendLocation => ({
  id: id(5),
  name: "Location",
  pickupAddress: "Address",
  latitude: "41.7",
  longitude: "44.8",
  deliveryRadiusMeters: 1000,
  timezone: "Asia/Tbilisi",
  woltVenueId: null,
  active: true,
  menuId: id(2),
  defaultLocale: "ka",
  hours: [],
  itemAvailabilityOverrides: [],
})
export const makeCompany = (): ICompany => ({
  id: id(1),
  name: "Restaurant",
  role: "owner",
  locations: [
    { id: id(5), name: { ka: "Location", en: "Location", ru: "Location" }, menuId: id(2) },
  ],
  menus: [{ id: id(2), name: { ka: "Menu", en: "Menu", ru: "Menu" } }],
})
