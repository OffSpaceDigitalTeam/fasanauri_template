"use client"

import type { ReactElement } from "react"

import { Clock3 } from "lucide-react"
import { useTranslations } from "next-intl"

import OrderHistoryDialog from "@/components/features/orders/history/OrderHistoryDialog"
import PendingOrderGroup from "@/components/features/orders/history/PendingOrderGroup"
import { SheetFooter } from "@/components/ui/sheet"
import { useCart } from "@/hooks/cart/useCart"
import { getOrderGroups } from "@/lib/orders/getOrderGroups"

const PendingOrders = (): ReactElement => {
  const t = useTranslations("PendingOrders")
  const orders = useCart((state) => state.pendingOrders)

  const groups = getOrderGroups(orders)
  const activeGroups = groups.filter((group) => group.heading !== "history")
  const history = groups.find((group) => group.heading === "history")

  return (
    <section
      aria-label={t("title")}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pt-2 pb-6">
        {activeGroups.length > 0 ? (
          activeGroups.map((group) => (
            <PendingOrderGroup
              key={group.heading}
              group={group}
            />
          ))
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Clock3
              aria-hidden="true"
              className="size-10 text-muted-foreground"
            />
            <h2 className="text-lg font-medium">{t("emptyTitle")}</h2>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              {t("emptyDescription")}
            </p>
          </div>
        )}
      </div>
      {history && (
        <SheetFooter className="shrink-0 border-t">
          <OrderHistoryDialog orders={history.orders} />
        </SheetFooter>
      )}
    </section>
  )
}

export default PendingOrders
