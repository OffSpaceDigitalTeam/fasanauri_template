import type { ReactElement } from "react"
import type { Control } from "react-hook-form"
import { useTranslations } from "next-intl"

import CatalogFeedback from "@/components/admin/catalog/CatalogFeedback"
import ProductAvailabilityToggle from "@/components/admin/catalog/ProductAvailabilityToggle"
import FormFooter from "@/components/admin/shared/FormFooter"
import { Button } from "@/components/ui/button"
import type { TLocalizedProductInput } from "@/types/admin/product"

interface IProps {
  control: Control<TLocalizedProductInput>
  menuId: string
  existing: boolean
  blocked: boolean
  saving: boolean
  onCancel: () => void
}

const ProductEditFooter = ({
  control,
  menuId,
  existing,
  blocked,
  saving,
  onCancel,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const creating = saving && !existing

  return (
    <>
      <CatalogFeedback
        menuId={menuId}
        inDialog
      />
      <FormFooter>
        <ProductAvailabilityToggle
          control={control}
          disabled={creating}
        />
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            type="submit"
            size="lg"
            disabled={blocked}
            loading={creating}
          >
            {t(creating ? "savingChanges" : existing ? "saveChanges" : "addProduct")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={creating}
            onClick={onCancel}
          >
            {t("cancel")}
          </Button>
        </div>
        {creating && (
          <span
            role="status"
            className="sr-only"
          >
            {t("savingChanges")}
          </span>
        )}
      </FormFooter>
    </>
  )
}

export default ProductEditFooter
