import type { ReactElement } from "react"
import { getTranslations } from "next-intl/server"

const OrdersOverview = async (): Promise<ReactElement> => {
  const t = await getTranslations("Admin")

  return (
    <section
      role="status"
      className="rounded-xl border bg-card p-8"
    >
      <p className="text-muted-foreground">{t("ordersUnavailable")}</p>
    </section>
  )
}

export default OrdersOverview
