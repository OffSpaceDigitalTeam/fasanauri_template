import type { ReactElement } from "react"

import type { ICartLine } from "@/types/cart"

interface IProps {
  line: ICartLine
}

const OrderLineOptions = ({ line }: IProps): ReactElement | null => {
  const groups = line.product.modifierGroups
    .map((group) => ({
      id: group.id,
      name: group.name,
      options: group.options
        .filter((option) => line.modifierOptionIds.includes(option.id))
        .map((option) => option.name),
    }))
    .filter((group) => group.options.length > 0)

  if (!groups.length) {
    return null
  }

  return (
    <dl className="mt-1 space-y-0.5 text-xs break-words text-muted-foreground">
      {groups.map((group) => (
        <div
          key={group.id}
          className="flex flex-wrap gap-x-1.5"
        >
          <dt className="font-medium">{group.name}</dt>
          <dd>{group.options.join(", ")}</dd>
        </div>
      ))}
    </dl>
  )
}

export default OrderLineOptions
