"use client"

import { useState } from "react"
import { useLocale } from "next-intl"

import { ApiError } from "@/api/apiError"
import { checkCartPrices } from "@/api/client/checkCartPrices"
import { getCartStore } from "@/lib/cart/getCartStore"
import { haveCartPricesChanged } from "@/lib/cart/haveCartPricesChanged"
import { useCatalog } from "@/hooks/useCatalog"
import type { TCheckoutValues } from "@/types/checkout/checkout"

interface IReturn {
  completed: boolean
  error: "selectionUnavailable" | "priceCheckFailed" | "pricesUpdated" | "orderUnavailable" | null
  complete: (values: TCheckoutValues) => Promise<void>
}

export const useCheckout = (): IReturn => {
  const locale = useLocale()
  const { demo } = useCatalog()
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<IReturn["error"]>(null)

  const complete = async (values: TCheckoutValues): Promise<void> => {
    setError(null)
    const store = getCartStore()
    const snapshot = store.getState().lines

    try {
      const lines = await checkCartPrices(snapshot, locale)

      if (store.getState().lines !== snapshot) {
        setError("pricesUpdated")

        return
      }

      store.getState().replaceLines(lines)

      if (haveCartPricesChanged(snapshot, lines)) {
        setError("pricesUpdated")

        return
      }

      if (!demo) {
        // when an actual order API is ready, submit the validated checkout here through the API directory.
        setError("orderUnavailable")

        return
      }

      if (store.getState().submitDemoOrder(values.note)) {
        setCompleted(true)
      }
    } catch (error) {
      setError(
        error instanceof ApiError && [400, 404, 409].includes(error.status)
          ? "selectionUnavailable"
          : "priceCheckFailed"
      )
    }
  }

  return { completed, error, complete }
}
