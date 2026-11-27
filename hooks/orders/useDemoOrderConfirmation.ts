"use client"

import { useEffect } from "react"

import { useCart } from "@/hooks/cart/useCart"
import { scheduleDemoOrderConfirmation } from "@/api/mock/orders/scheduleDemoOrderConfirmation"

export const useDemoOrderConfirmation = (enabled: boolean): void => {
  const ready = useCart((state) => state.ready)
  const requestConfirmation = useCart((state) => state.requestOrderConfirmation)
  useEffect(() => {
    if (!ready || !enabled) {
      return
    }

    return scheduleDemoOrderConfirmation(requestConfirmation)
  }, [ready, requestConfirmation, enabled])
}
