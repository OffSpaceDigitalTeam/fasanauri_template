import type { ICartLine } from "@/types/cart"
import type { IDemoOrder } from "@/types/orders/order"
import { getCartTotal } from "@/lib/cart/getCartTotal"

// when an order endpoint is ready, the actual backend must create and authorize this record.
export const createSubmittedOrder = (lines: ICartLine[], id: number, note: string): IDemoOrder => {
  return {
    id,
    status: "pending",
    lines: structuredClone(lines),
    count: lines.reduce((total, line) => total + line.quantity, 0),
    totalMinor: getCartTotal(lines),
    deliveryFeeMinor: null,
    estimatedMinutes: null,
    estimatedArrivalAt: null,
    declineReason: null,
    createdAt: new Date().toISOString(),
    note,
  }
}
