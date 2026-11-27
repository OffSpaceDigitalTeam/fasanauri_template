import type { ICartLine } from "@/types/cart"

export const getCartLineKey = (line: Pick<ICartLine, "product" | "modifierOptionIds">): string => {
  return [line.product.locationId, line.product.id, ...[...line.modifierOptionIds].sort()].join(":")
}
