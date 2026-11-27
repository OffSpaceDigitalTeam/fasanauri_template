import { createTestProduct } from "@/tests/fixtures/createTestProduct"
import type { IProduct } from "@/types/menu/menu"

export const createTestModifierProduct = (): IProduct => {
  return createTestProduct({
    modifierGroups: [
      {
        id: "00000000-0000-4000-8000-000000000004",
        name: "Size",
        minSelections: 1,
        maxSelections: 1,
        sortOrder: 0,
        options: [
          {
            id: "00000000-0000-4000-8000-000000000005",
            name: "Regular",
            priceDeltaTetri: 0,
            sortOrder: 0,
          },
          {
            id: "00000000-0000-4000-8000-000000000006",
            name: "Large",
            priceDeltaTetri: 300,
            sortOrder: 1,
          },
        ],
      },
    ],
  })
}
