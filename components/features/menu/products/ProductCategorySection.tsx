"use client"

import VirtualProductGrid from "@/components/features/menu/products/VirtualProductGrid"
import { useId } from "react"
import { useTranslations } from "next-intl"
import { Separator } from "@/components/ui/separator"
import type { IProductSummary } from "@/types/menu/menu"
import type { ReactElement } from "react"

interface IProps {
  id: string
  title: string
  products: IProductSummary[]
  count?: number
  first: boolean
}

const ProductCategorySection = ({ id, title, products, count, first }: IProps): ReactElement => {
  const headingId = useId()
  const t = useTranslations("Menu")

  return (
    <section
      className="w-full min-w-0"
      aria-labelledby={headingId}
      data-category={id}
    >
      {!first && <Separator className="my-8" />}
      <h2
        id={headingId}
        className="mb-4 flex items-baseline gap-2 text-xl font-semibold"
      >
        {title}
        {count !== undefined && (
          <span
            className="relative -top-0.5 text-sm font-normal text-muted-foreground tabular-nums"
            aria-label={t("results", { count })}
          >
            ({count})
          </span>
        )}
      </h2>
      <VirtualProductGrid
        products={products}
        eager={first}
      />
    </section>
  )
}

export default ProductCategorySection
