import { getFixtureImageUrl } from "./getFixtureImageUrl.mjs"

export const getFixturePublicItem = ({ menu, location }, itemId, locale) => {
  const item = menu.categories
    .filter(({ visible }) => visible)
    .flatMap(({ items }) => items)
    .find(({ id }) => id === itemId)

  const available =
    location.itemAvailabilityOverrides.find((override) => override.itemId === itemId)?.available ??
    item?.available

  const translation = item?.translations[locale]

  if (!item?.visible || !available || !translation) {
    return null
  }

  const { id, categoryId, priceMinor, imageKey, sortOrder } = item
  const modifierGroups = item.groupIds.flatMap((groupId, index) => {
    const group = menu.modifierGroups.find(({ id }) => id === groupId)

    if (!group) {
      return []
    }

    const options = group.options
      .filter(({ available }) => available)
      .sort(
        (first, second) => first.sortOrder - second.sortOrder || first.id.localeCompare(second.id)
      )
      .map(({ id, translations, priceDeltaTetri, sortOrder }) => ({
        id,
        name: translations[locale],
        priceDeltaTetri,
        sortOrder,
      }))

    return [
      {
        id: group.id,
        name: group.translations[locale],
        minSelections: group.minSelections,
        maxSelections: group.maxSelections,
        sortOrder: index,
        options,
      },
    ]
  })

  return {
    id,
    categoryId,
    priceMinor,
    imageKey,
    imageUrl: getFixtureImageUrl(imageKey),
    sortOrder,
    ...translation,
    modifierGroups,
  }
}
