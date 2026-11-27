"use client"

import { useEffect } from "react"
import { useLocale } from "next-intl"
import { loadMenuItem } from "@/api/client/menuItemCache"
import { getCartStore } from "@/lib/cart/getCartStore"
import { useCart } from "@/hooks/cart/useCart"
import type { IMenuItem } from "@/types/api/catalog"

export const useCartLocale = (enabled: boolean): void => {
  const locale = useLocale()
  const ready = useCart((state) => state.ready)
  const items = useCart((state) =>
    [
      ...new Set(
        [...state.lines, ...state.pendingOrders.flatMap((order) => order.lines)]
          .filter((line) => line.product.locale !== locale)
          .map(({ product }) => `${product.locationId}:${product.id}`)
      ),
    ]
      .sort()
      .join(",")
  )

  useEffect(() => {
    if (!enabled || !ready || !items) {
      return
    }

    const controller = new AbortController()
    const localize = async (): Promise<void> => {
      const byLocation = new Map<string, IMenuItem[]>()
      const references = items.split(",")

      for (let index = 0; index < references.length; index += 3) {
        const results = await Promise.allSettled(
          references.slice(index, index + 3).map(async (reference) => {
            const [locationId, itemId] = reference.split(":")
            const item = await loadMenuItem(locationId, itemId, locale)

            return { locationId, item }
          })
        )

        if (controller.signal.aborted) {
          return
        }

        for (const result of results) {
          if (result.status === "fulfilled") {
            const { locationId, item } = result.value
            const entries = byLocation.get(locationId) ?? []
            entries.push(item)
            byLocation.set(locationId, entries)
          }
        }
      }

      for (const [locationId, localizedItems] of byLocation) {
        // applies text to the latest state so edits made during the request are preserved.
        getCartStore()
          .getState()
          .localizeMenu({
            locationId,
            locale,
            categories: [{ items: localizedItems }],
          })
      }
    }

    void localize()

    return () => controller.abort()
  }, [enabled, ready, locale, items])
}
