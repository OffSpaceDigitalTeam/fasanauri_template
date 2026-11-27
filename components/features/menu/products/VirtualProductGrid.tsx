"use client"

import { useState } from "react"
import type { FocusEvent, KeyboardEvent, ReactElement } from "react"

import ProductCard from "@/components/features/menu/products/ProductCard"
import InitialProductGrid from "@/components/features/menu/products/InitialProductGrid"
import { useProductGridLayout } from "@/hooks/menu/useProductGridLayout"
import { useProductGridVirtualizer } from "@/hooks/menu/useProductGridVirtualizer"
import { PRODUCT_GRID_CLASS_NAME } from "@/constants"
import {
  MENU_GRID_GAP_PX,
  MENU_CARD_BODY_HEIGHT_PX,
  MENU_CARD_MAX_IMAGE_HEIGHT_PX,
} from "@/constants"
import type { IProductSummary } from "@/types/menu/menu"

interface IProps {
  products: IProductSummary[]
  eager?: boolean
}

const VirtualProductGrid = ({ products, eager = false }: IProps): ReactElement => {
  const { container, columns, width, offset, measured } = useProductGridLayout()
  const [focusedRow, setFocusedRow] = useState<number | null>(null)
  const rowCount = Math.ceil(products.length / columns)
  const rowHeight =
    Math.min(
      ((width - (columns - 1) * MENU_GRID_GAP_PX) / columns) * 0.75,
      MENU_CARD_MAX_IMAGE_HEIGHT_PX
    ) +
    MENU_CARD_BODY_HEIGHT_PX +
    MENU_GRID_GAP_PX

  const virtualizer = useProductGridVirtualizer({ rowCount, rowHeight, offset, focusedRow })

  const handleFocus = (event: FocusEvent<HTMLDivElement>): void => {
    const index = event.target.closest<HTMLElement>("[data-product-index]")?.dataset.productIndex

    if (index !== undefined) {
      setFocusedRow(Math.floor(Number(index) / columns))
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocusedRow(null)
    }
  }

  const handleKeyDown = async (event: KeyboardEvent<HTMLDivElement>): Promise<void> => {
    if (!measured) {
      return
    }

    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) {
      return
    }

    const index =
      event.target instanceof HTMLElement
        ? event.target.closest<HTMLElement>("[data-product-index]")?.dataset.productIndex
        : undefined

    if (index === undefined) {
      return
    }

    const next = Number(index) + (event.shiftKey ? -1 : 1)

    if (next < 0 || next >= products.length) {
      return
    }

    event.preventDefault()
    virtualizer.scrollToIndex(Math.floor(next / columns), { align: "auto" })

    for (let attempt = 0; attempt < 10; attempt++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      const button = container.current?.querySelector<HTMLButtonElement>(
        `[data-product-index="${next}"] button`
      )

      if (button) {
        button.focus()

        return
      }
    }
  }

  return (
    <div
      ref={container}
      className="relative w-full min-w-0 motion-safe:animate-[reveal-opacity_200ms_ease-out_backwards]"
      style={measured ? { height: virtualizer.getTotalSize() } : undefined}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      onKeyDown={handleKeyDown}
    >
      {!measured ? (
        <InitialProductGrid
          products={products}
          eager={eager}
        />
      ) : (
        virtualizer.getVirtualItems().map((row) => (
          <div
            key={`${columns}:${row.key}`}
            ref={virtualizer.measureElement}
            data-index={row.index}
            className={`${PRODUCT_GRID_CLASS_NAME} absolute top-0 left-0 pb-5`}
            style={{ transform: `translateY(${row.start - offset}px)` }}
          >
            {products
              .slice(row.index * columns, (row.index + 1) * columns)
              .map((product, index) => (
                <div
                  key={product.id}
                  data-product-index={row.index * columns + index}
                >
                  <ProductCard
                    product={product}
                    eager={eager && row.index === 0}
                  />
                </div>
              ))}
          </div>
        ))
      )}
    </div>
  )
}

export default VirtualProductGrid
