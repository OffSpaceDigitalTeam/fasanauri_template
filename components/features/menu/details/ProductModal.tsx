"use client"

import { useLayoutEffect, useRef, useState } from "react"
import type { ReactElement } from "react"
import { useSearchParams } from "next/navigation"

import ProductModalBody from "@/components/features/menu/details/ProductModalBody"
import ProductDialogClose from "@/components/features/menu/details/ProductDialogClose"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { useSelectedPlace } from "@/hooks/places/useSelectedPlace"
import { updateProductDialogURL } from "@/lib/menu/updateProductDialogURL"
import type { IProductSummary } from "@/types/menu/menu"

interface IProps {
  products?: IProductSummary[]
}

const ProductModal = ({ products }: IProps): ReactElement => {
  const params = useSearchParams()
  const id = params.get("product")
  const options = params.get("options") ?? ""
  const returnOptions = params.get("returnOptions")
  const editing = params.get("edit") === "1"
  const { id: locationId } = useSelectedPlace()
  const key = JSON.stringify([locationId, id, options, editing, returnOptions])
  const current = { id, options, editing, returnOptions, locationId, key }
  const [previous, setPrevious] = useState(current)
  const closing = useRef(false)

  useLayoutEffect(() => {
    closing.current = false
  }, [key])

  // the closing popup keeps its product while the url returns to the underlying page.
  if (id && previous.key !== key) {
    setPrevious(current)
  }

  const visible = id ? current : previous
  const summary = products?.find(
    (product) => product.id === visible.id && product.locationId === visible.locationId
  )

  const close = (): void => {
    if (!id || closing.current) {
      return
    }

    closing.current = true
    updateProductDialogURL(null)
  }

  const handleOpenChange = (open: boolean): void => {
    if (!open) {
      close()
    }
  }

  return (
    <Dialog
      open={!!id}
      orderKey={visible.key}
      modal={false}
      onOpenChange={handleOpenChange}
    >
      <DialogContent
        showCloseButton={false}
        className="product-dialog z-47 flex flex-col gap-0 border border-foreground/25 p-0 ring-0 sm:max-w-lg"
      >
        <ProductDialogClose />
        <ProductModalBody
          key={visible.key}
          id={visible.id}
          locationId={visible.locationId}
          active={!!id}
          editing={visible.editing}
          summary={summary}
          options={visible.options}
          returnOptions={visible.returnOptions}
          onAdded={close}
        />
      </DialogContent>
    </Dialog>
  )
}

export default ProductModal
