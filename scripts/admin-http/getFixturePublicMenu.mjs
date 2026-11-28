import { getFixturePublicItem } from "./getFixturePublicItem.mjs"
import { getFixtureImageUrl } from "./getFixtureImageUrl.mjs"

export const getFixturePublicMenu = (url, catalog) => {
  const { menu, location } = catalog
  const locale = url.searchParams.get("locale") ?? location.defaultLocale
  const menuPath = `/v1/locations/${location.id}/menu`
  const overview = { locationId: location.id, menuId: menu.id, locale }
  const categories = menu.categories.filter(({ visible }) => visible)

  if (url.pathname === menuPath) {
    return {
      ...overview,
      locationName: location.name,
      defaultLocale: location.defaultLocale,
      categories: categories.map(({ id, translations, sortOrder, imageKey }) => ({
        id,
        name: translations[locale],
        sortOrder,
        imageUrl: getFixtureImageUrl(imageKey),
      })),
    }
  }

  const categoryId = url.searchParams.get("categoryId")
  const limit = Number(url.searchParams.get("limit") ?? 20)
  const offset = Number(url.searchParams.get("offset") ?? 0)
  const items = categories
    .filter(({ id }) => !categoryId || id === categoryId)
    .flatMap(({ items }) => [...items].sort((first, second) => first.sortOrder - second.sortOrder))
    .map(({ id }) => getFixturePublicItem(catalog, id, locale))
    .filter(Boolean)
    .map((item) => {
      delete item.modifierGroups

      return item
    })

  return {
    ...overview,
    items: items.slice(offset, offset + limit),
    pagination: { limit, offset, hasMore: offset + limit < items.length },
  }
}
