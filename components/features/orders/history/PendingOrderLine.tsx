import { getCartLineUnitPrice } from "@/lib/cart/getCartLineUnitPrice"
import type { ReactElement } from "react"

import { useLocale, useTranslations } from "next-intl"

import ProductPhoto from "@/components/shared/media/ProductPhoto"
import OrderLineOptions from "@/components/shared/OrderLineOptions"
import QuantityPrice from "@/components/shared/quantity/QuantityPrice"
import { formatPrice } from "@/lib/formatPrice"
import type { ICartLine } from "@/types/cart"

interface IProps {
  line: ICartLine
}

const PendingOrderLine = ({ line }: IProps): ReactElement => {
  const locale = useLocale()
  const t = useTranslations("PendingOrders")

  return (
    <li className="group/card flex gap-3 border-b py-4 last:border-0">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-md">
        <ProductPhoto
          imageURL={line.product.imageURL}
          alt={line.product.name}
          sizes="80px"
        />
      </div>
      <div className="min-h-20 min-w-0 flex-1 space-y-1">
        <p className="text-sm font-medium">{line.product.name}</p>
        <OrderLineOptions line={line} />
        <p className="text-xs text-muted-foreground">
          {t("unitPrice", { price: formatPrice(getCartLineUnitPrice(line), locale) })}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-xs text-muted-foreground">
            {t("quantity", { count: line.quantity })}
          </span>
          <span className="font-semibold">
            <QuantityPrice
              priceMinor={getCartLineUnitPrice(line)}
              quantity={line.quantity}
            />
          </span>
        </div>
      </div>
    </li>
  )
}

export default PendingOrderLine
