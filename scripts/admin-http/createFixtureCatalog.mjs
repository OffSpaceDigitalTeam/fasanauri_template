const names = { ka: "Test", en: "Test", ru: "Test" }
import { fixtureId } from "./fixtureId.mjs"

export const createFixtureCatalog = () => {
  const restaurantId = fixtureId(1),
    menuId = fixtureId(2),
    categoryId = fixtureId(3),
    itemId = fixtureId(4),
    locationId = fixtureId(5),
    groupId = fixtureId(6)

  const item = {
    id: itemId,
    categoryId,
    priceMinor: 1234,
    imageKey: "owned/image.webp",
    sortOrder: 7,
    available: true,
    visible: true,
    translations: Object.fromEntries(
      Object.keys(names).map((key) => [key, { name: "Fixture item", description: null }])
    ),
    groupIds: [],
  }

  const menu = {
    id: menuId,
    internalName: "Fixture menu",
    active: true,
    locales: Object.keys(names).map((tag) => ({ tag, enabled: true })),
    categories: [
      {
        id: categoryId,
        sortOrder: 0,
        visible: true,
        translations: names,
        items: [
          item,
          ...Array.from({ length: 103 }, (_, index) => ({
            ...item,
            id: fixtureId(200 + index),
            sortOrder: 100 + index,
            translations: Object.fromEntries(
              Object.keys(names).map((key) => [
                key,
                { name: `Fixture dish ${index + 1}`, description: null },
              ])
            ),
          })),
        ],
      },
    ],
    modifierGroups: [
      {
        id: groupId,
        minSelections: 0,
        maxSelections: 1,
        translations: names,
        options: [
          {
            id: fixtureId(7),
            groupId,
            priceDeltaTetri: 200,
            sortOrder: 0,
            available: true,
            translations: names,
          },
        ],
      },
    ],
  }

  const location = {
    id: locationId,
    name: "Fixture location",
    pickupAddress: "Address",
    latitude: "41.7",
    longitude: "44.8",
    deliveryRadiusMeters: 1000,
    timezone: "Asia/Tbilisi",
    woltVenueId: null,
    active: true,
    menuId,
    defaultLocale: "ka",
    hours: [],
    itemAvailabilityOverrides: [],
  }

  const alternateLocation = {
    ...location,
    id: fixtureId(11),
    name: "Second fixture location",
    itemAvailabilityOverrides: [],
  }

  const unassignedLocation = {
    ...location,
    id: fixtureId(12),
    name: "Unassigned fixture location",
    active: false,
    menuId: null,
    itemAvailabilityOverrides: [],
  }

  const user = {
    id: fixtureId(10),
    email: "owner@example.test",
    aud: "authenticated",
    role: "authenticated",
    app_metadata: {},
    user_metadata: {},
    created_at: new Date().toISOString(),
  }

  return {
    restaurantId,
    menuId,
    categoryId,
    itemId,
    locationId,
    groupId,
    item,
    menu,
    location,
    locations: [location, alternateLocation, unassignedLocation],
    alternateLocationId: alternateLocation.id,
    user,
  }
}
