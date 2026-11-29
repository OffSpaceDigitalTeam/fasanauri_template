import { getFixtureImageUrl } from "./getFixtureImageUrl.mjs"

export const getCatalogFixtureResponse = (
  url,
  { menu, locations, restaurantId },
  { invalidResponse, categoryImagesSupported }
) => {
  const base = `/v1/admin/restaurants/${restaurantId}`
  const menuPath = `${base}/menus/${menu.id}`
  const page = (rows) => {
    const limit = Number(url.searchParams.get("limit") ?? 20)
    const offset = Number(url.searchParams.get("offset") ?? 0)

    return {
      items: rows.slice(offset, offset + limit),
      pagination: { limit, offset, hasMore: rows.length > offset + limit },
    }
  }

  switch (url.pathname) {
    case `${base}/locations`:
      return page(
        locations.map((location) => {
          const summary = { ...location }
          delete summary.itemAvailabilityOverrides

          return summary
        })
      )

    case `${base}/menus`:
      return page([{ id: menu.id, internalName: menu.internalName, active: true }])
    case menuPath: {
      const { id, internalName, active, locales, categories } = menu

      return invalidResponse
        ? {}
        : {
            id,
            internalName,
            active,
            locales,
            categories: categories.map(({ id, sortOrder, visible, translations, imageKey }) => ({
              id,
              sortOrder,
              visible,
              translations,
              ...(categoryImagesSupported && {
                imageKey: imageKey ?? null,
                imageUrl: getFixtureImageUrl(imageKey),
              }),
            })),
          }
    }

    case `${menuPath}/items`: {
      const categoryId = url.searchParams.get("categoryId")
      const categories = menu.categories.filter(
        (category) => !categoryId || category.id === categoryId
      )

      if (!categories.length) {
        return null
      }

      return page(
        categories.flatMap((category) =>
          [...category.items]
            .sort((first, second) => first.sortOrder - second.sortOrder)
            .map((item) => ({ ...item, imageUrl: getFixtureImageUrl(item.imageKey) }))
        )
      )
    }

    case `${menuPath}/modifier-groups`:
      return page(
        menu.modifierGroups.map(({ id, minSelections, maxSelections, translations }) => ({
          id,
          minSelections,
          maxSelections,
          translations,
        }))
      )
    default: {
      const location = locations.find(
        ({ id }) => url.pathname === `${base}/locations/${id}/availability`
      )

      if (location) {
        return page(location.itemAvailabilityOverrides)
      }

      const group = menu.modifierGroups.find(
        ({ id }) => url.pathname === `${menuPath}/modifier-groups/${id}/options`
      )

      return group ? page(group.options) : null
    }
  }
}
