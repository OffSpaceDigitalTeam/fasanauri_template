import type { ReactElement } from "react"

import { useTranslations } from "next-intl"

import OrderCards from "@/components/features/orders/history/OrderCards"
import type { IOrderGroup } from "@/types/orders/order"

interface IProps {
  group: IOrderGroup
}

const PendingOrderGroup = ({ group }: IProps): ReactElement => {
  const t = useTranslations("PendingOrders")

  return (
    <section
      aria-label={t(group.heading)}
      className="space-y-4"
    >
      <h2 className="text-lg font-semibold">{t(group.heading)}</h2>
      <OrderCards orders={group.orders} />
    </section>
  )
}

export default PendingOrderGroup
