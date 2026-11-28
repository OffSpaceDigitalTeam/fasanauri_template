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

  return {
    id,
    categoryId,
    priceMinor,
    imageKey,
    imageUrl: getFixtureImageUrl(imageKey),
    sortOrder,
    ...translation,
    modifierGroups: [],
  }
}
