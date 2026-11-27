import type { IProduct } from "@/types/menu/menu"

export const createTestProduct = (overrides: Partial<IProduct> = {}): IProduct => {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    categoryId: "00000000-0000-4000-8000-000000000002",
    locationId: "00000000-0000-4000-8000-000000000003",
    locale: "en",
    name: "Sample dish",
    description: "Sample description",
    priceTetri: 1200,
    imageKey: null,
    imageURL: "/images/placeholder_food.webp",
    sortOrder: 0,
    modifierGroups: [],
    ...overrides,
  }
}
