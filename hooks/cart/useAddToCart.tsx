"use client"

import { toast } from "sonner"
import CartAddedToast from "@/components/features/cart/feedback/CartAddedToast"
import { saveProductOrder } from "@/lib/cart/saveProductOrder"
import { useCart } from "@/hooks/cart/useCart"
import { getCartStore } from "@/lib/cart/getCartStore"
import type { ICartLine } from "@/types/cart"
interface IReturn {
  add: (selection: ICartLine, originalOptionIds?: string[]) => boolean
  ready: boolean
}

export const useAddToCart = (): IReturn => {
  const ready = useCart((state) => state.ready)
  const add = (selection: ICartLine, originalOptionIds?: string[]): boolean => {
    const change = saveProductOrder(getCartStore().getState(), selection, originalOptionIds)

    if (!change) {
      return false
    }

    toast.custom(
      (id) => (
        <CartAddedToast
          product={selection.product}
          change={change}
          modifierOptionIds={originalOptionIds ?? selection.modifierOptionIds}
          onClose={() => toast.dismiss(id)}
        />
      ),
      { duration: 3500 }
    )

    return true
  }

  return { add, ready }
}
