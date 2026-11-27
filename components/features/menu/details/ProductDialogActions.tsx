import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import CtaPattern from "@/components/shared/media/CtaPattern"
import QuantityControl from "@/components/shared/quantity/QuantityControl"
import QuantityPrice from "@/components/shared/quantity/QuantityPrice"
import { Button } from "@/components/ui/button"
import type { useProductOrder } from "@/hooks/menu/useProductOrder"

interface IProps {
  order: ReturnType<typeof useProductOrder>
  canStartSelection: boolean
  returningToCartLine: boolean
  onChangeDraft: () => void
}

const ProductDialogActions = ({
  order,
  canStartSelection,
  returningToCartLine,
  onChangeDraft,
}: IProps): ReactElement => {
  const t = useTranslations("Menu")
  const common = useTranslations("Common")
  const { quantity, minimum, action, priceTetri, canSubmit, waiting, changeQuantity, submit } =
    order

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-3 border-t bg-popover p-4 sm:p-6">
      <QuantityControl
        quantity={quantity}
        minimum={minimum}
        onChange={changeQuantity}
        label={common("quantity")}
      />
      <Button
        onClick={submit}
        disabled={!canSubmit || waiting}
        aria-busy={waiting || undefined}
        className="relative isolate h-auto min-h-11 flex-1 flex-wrap gap-x-2 gap-y-0 overflow-hidden px-3 py-2 font-semibold whitespace-normal"
      >
        <CtaPattern />
        {t(action)}
        {quantity > 0 && (
          <QuantityPrice
            priceMinor={priceTetri}
            quantity={quantity}
          />
        )}
      </Button>
      {canStartSelection && (
        <div className="w-full border-t pt-3">
          <Button
            type="button"
            variant="outline"
            className="min-h-10 w-full"
            onClick={onChangeDraft}
          >
            {t(returningToCartLine ? "backToCurrentItem" : "startNewSelection")}
          </Button>
        </div>
      )}
      {waiting && (
        <p
          role="status"
          className="w-full text-sm text-muted-foreground"
        >
          {t("loadingProduct")}
        </p>
      )}
    </div>
  )
}

export default ProductDialogActions
