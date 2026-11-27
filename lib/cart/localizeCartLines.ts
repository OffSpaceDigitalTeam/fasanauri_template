import type { ICartLine } from "@/types/cart"
import type { ILocalizedMenu } from "@/types/api/catalog"

export const localizeCartLines = (lines: ICartLine[], menu: ILocalizedMenu): ICartLine[] => {
  const products = new Map(
    menu.categories.flatMap((category) => category.items).map((item) => [item.id, item])
  )

  let changed = false
  const localized = lines.map((line) => {
    const item = products.get(line.product.id)

    if (
      line.product.locationId !== menu.locationId ||
      line.product.locale === menu.locale ||
      !item
    ) {
      return line
    }

    changed = true

    // translations refresh independently of saved prices, selections and order snapshots.
    return {
      ...line,
      product: {
        ...line.product,
        locale: menu.locale,
        name: item.name,
        description: item.description,
        modifierGroups: line.product.modifierGroups.map((group) => {
          const translated = item.modifierGroups.find((candidate) => candidate.id === group.id)

          return {
            ...group,
            name: translated?.name ?? group.name,
            options: group.options.map((option) => ({
              ...option,
              name:
                translated?.options.find((candidate) => candidate.id === option.id)?.name ??
                option.name,
            })),
          }
        }),
      },
    }
  })

  return changed ? localized : lines
}
