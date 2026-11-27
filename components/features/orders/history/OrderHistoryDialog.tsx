import { useState } from "react"
import type { ChangeEvent, ReactElement } from "react"
import { History, Search, X } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import OrderCards from "@/components/features/orders/history/OrderCards"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { IDemoOrder } from "@/types/orders/order"

interface IProps {
  orders: IDemoOrder[]
}

const OrderHistoryDialog = ({ orders }: IProps): ReactElement => {
  const t = useTranslations("PendingOrders")
  const common = useTranslations("Common")
  const locale = useLocale()
  const [query, setQuery] = useState("")

  const search = query.trim().toLocaleLowerCase(locale)
  const results = search
    ? orders.filter((order) =>
        [
          t("orderNumber", { number: order.id }),
          `#${order.id}`,
          t(order.status),
          ...order.lines.map((line) => line.product.name),
        ].some((text) => text.toLocaleLowerCase(locale).includes(search))
      )
    : orders

  const handleOpenChange = (open: boolean): void => {
    if (open) {
      setQuery("")
    }
  }

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setQuery(event.target.value)
  }

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="h-10 w-full"
          />
        }
      >
        <History aria-hidden="true" />
        {t("viewHistory")}
      </DialogTrigger>
      <DialogContent
        className="order-history-dialog z-55 flex max-h-[calc(100dvh-2rem)] min-h-0 flex-col sm:max-w-lg"
        showCloseButton={false}
      >
        <DialogTitle className="pr-8 text-lg font-semibold">{t("history")}</DialogTitle>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={handleSearchChange}
            aria-label={t("searchHistory")}
            placeholder={t("searchHistory")}
            className="h-10 bg-background pl-9"
          />
        </div>
        <DialogClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={common("close")}
              className="absolute top-2 right-2"
            />
          }
        >
          <X aria-hidden="true" />
        </DialogClose>
        <div className="-mx-1 min-h-0 overflow-y-auto overscroll-contain px-1">
          {results.length > 0 ? (
            <OrderCards orders={results} />
          ) : (
            <p
              role="status"
              className="px-3 py-8 text-center text-muted-foreground"
            >
              {t(orders.length > 0 ? "historyNoMatches" : "historyEmpty")}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default OrderHistoryDialog
