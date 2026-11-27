import type { ReactElement } from "react"

import PendingOrderCard from "@/components/features/orders/history/PendingOrderCard"
import { useCart } from "@/hooks/cart/useCart"
import type { IDemoOrder } from "@/types/orders/order"

interface IProps {
  orders: IDemoOrder[]
}

const OrderCards = ({ orders }: IProps): ReactElement => {
  const selectedOrderId = useCart((state) => state.selectedOrderId)
  const toggleOrder = useCart((state) => state.toggleOrder)

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <PendingOrderCard
          key={order.id}
          order={order}
          selected={order.id === selectedOrderId}
          onSelect={() => toggleOrder(order.id)}
        />
      ))}
    </div>
  )
}

export default OrderCards
