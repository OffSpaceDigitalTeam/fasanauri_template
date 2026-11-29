"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"

import { MAX_CART_LINES, MAX_CART_QUANTITY } from "@/constants"
import { useAddToCart } from "@/hooks/cart/useAddToCart"
import { useCart } from "@/hooks/cart/useCart"
import { getCartLineKey } from "@/lib/cart/getCartLineKey"
import { getCartLineUnitPrice } from "@/lib/cart/getCartLineUnitPrice"
import { getProductOrderAction } from "@/lib/cart/getProductOrderAction"
import { validateModifierSelection } from "@/lib/cart/validateModifierSelection"
import { canApplyPendingProductOrder } from "@/lib/menu/canApplyPendingProductOrder"
import { getInitialModifierSelection } from "@/lib/menu/getInitialModifierSelection"
import type { IModifierGroup } from "@/types/api/catalog"
import type { ICartLine } from "@/types/cart"
import type { IProduct } from "@/types/menu/menu"

interface IOptions {
  product: IProduct
  active: boolean
  editing: boolean
  startNewSelection: boolean
  detailsPending: boolean
  initialOptionIds: string[]
  onAdded: () => void
}

interface IReturn {
  optionIds: string[]
  cartOptionIds?: string[]
  quantity: number
  minimum: number
  action: ReturnType<typeof getProductOrderAction>
  priceTetri: number
  lineLimitReached: boolean
  quantityLimitReached: boolean
  differentLocation: boolean
  canSubmit: boolean
  waiting: boolean
  changeOptions: (group: IModifierGroup, ids: string[]) => void
  changeQuantity: (quantity: number) => void
  submit: () => void
}

export const useProductOrder = ({
  product,
  active,
  editing,
  startNewSelection,
  detailsPending,
  initialOptionIds,
  onAdded,
}: IOptions): IReturn => {
  const { add, ready } = useAddToCart()
  const lines = useCart((state) => state.lines)
  const [selectedOptions, setSelectedOptions] = useState<string[] | null>(null)
  const [selectedQuantity, setSelectedQuantity] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const pendingOrder = useRef<{ line: ICartLine; existingQuantity: number | undefined } | null>(
    null
  )

  const optionIds =
    selectedOptions ??
    getInitialModifierSelection(product.modifierGroups, initialOptionIds, startNewSelection)

  const hasModifications = product.modifierGroups.some(
    ({ options, maxSelections }) => options.length > 0 && maxSelections > 0
  )

  const originalOptionIds = startNewSelection
    ? null
    : editing
      ? initialOptionIds
      : !hasModifications
        ? []
        : null

  const originalKey =
    originalOptionIds && getCartLineKey({ product, modifierOptionIds: originalOptionIds })

  const original = originalKey
    ? lines.find((line) => getCartLineKey(line) === originalKey)
    : undefined

  const minimum = original ? 0 : 1
  const quantity = Math.max(minimum, selectedQuantity ?? original?.quantity ?? 1)
  const selection = { product, quantity, modifierOptionIds: optionIds }
  const targetKey = getCartLineKey(selection)
  const matchingLine = lines.find((line) => getCartLineKey(line) === targetKey)
  const target = targetKey === originalKey ? undefined : matchingLine
  const cartLine =
    original ??
    matchingLine ??
    lines.find(
      ({ product: entry }) => entry.id === product.id && entry.locationId === product.locationId
    )

  const action = getProductOrderAction(quantity, original?.quantity)
  const priceTetri = getCartLineUnitPrice(selection)
  const differentLocation = lines.length > 0 && lines[0].product.locationId !== product.locationId
  const lineLimitReached = !original && !target && lines.length >= MAX_CART_LINES
  const quantityLimitReached = (target?.quantity ?? 0) + quantity > MAX_CART_QUANTITY
  const canSubmit =
    active &&
    ready &&
    !differentLocation &&
    !lineLimitReached &&
    !quantityLimitReached &&
    (quantity === 0 || validateModifierSelection(product.modifierGroups, optionIds))

  const waiting = detailsPending && submitted
  const commit = (): void => {
    if (add(selection, original?.modifierOptionIds)) {
      onAdded()
    }
  }

  const resolvePendingOrder = useEffectEvent(() => {
    const request = pendingOrder.current
    pendingOrder.current = null

    if (
      request &&
      canSubmit &&
      request.existingQuantity === original?.quantity &&
      canApplyPendingProductOrder(request.line, selection)
    ) {
      commit()
    }
  })

  useEffect(() => {
    if (!active) {
      pendingOrder.current = null
    } else if (!detailsPending) {
      resolvePendingOrder()
    }
  }, [active, detailsPending])

  const changeOptions = (group: IModifierGroup, ids: string[]): void => {
    setSelectedOptions([
      ...optionIds.filter((id) => !group.options.some((option) => option.id === id)),
      ...ids,
    ])
  }

  const changeQuantity = (nextQuantity: number): void => {
    pendingOrder.current = null
    setSubmitted(false)
    setSelectedQuantity(Math.max(minimum, nextQuantity))
  }

  const submit = (): void => {
    if (!canSubmit || waiting) {
      return
    }

    if (detailsPending) {
      pendingOrder.current = { line: selection, existingQuantity: original?.quantity }
      setSubmitted(true)

      return
    }

    pendingOrder.current = null
    commit()
  }

  return {
    optionIds,
    cartOptionIds: cartLine?.modifierOptionIds,
    quantity,
    minimum,
    action,
    priceTetri,
    differentLocation,
    lineLimitReached,
    quantityLimitReached,
    canSubmit,
    waiting,
    changeOptions,
    changeQuantity,
    submit,
  }
}
