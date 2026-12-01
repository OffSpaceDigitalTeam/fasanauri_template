import type { ReactElement } from "react"

import { ChevronDown } from "lucide-react"
import { useTranslations } from "next-intl"

import OrderFlow from "@/components/features/checkout/OrderFlow"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const OrderFlowDropdown = (): ReactElement => {
  const t = useTranslations("Checkout")

  return (
    <aside
      aria-label={t("orderInformation")}
      className="min-w-0 md:col-span-2 lg:col-span-1"
    >
      <Collapsible className="rounded-xl border bg-card">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 rounded-xl p-5 text-left text-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t("orderInformation")}
          <ChevronDown
            aria-hidden="true"
            className="size-5 shrink-0 transition-transform group-data-[panel-open]:rotate-180"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-5 pb-5">
          <OrderFlow />
        </CollapsibleContent>
      </Collapsible>
    </aside>
  )
}

export default OrderFlowDropdown
