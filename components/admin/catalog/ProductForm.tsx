"use client"

import { useRef, useState } from "react"
import type { FormEvent, ReactElement } from "react"
import { useLocale } from "next-intl"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import ProductEditFooter from "@/components/admin/catalog/ProductEditFooter"
import ProductAvailability from "@/components/admin/catalog/ProductAvailability"
import CatalogImageField from "@/components/admin/catalog/CatalogImageField"
import ProductTranslationFields from "@/components/admin/catalog/ProductTranslationFields"
import ProductCategoryPicker from "@/components/admin/catalog/ProductCategoryPicker"
import ProductPriceField from "@/components/admin/catalog/ProductPriceField"
import { createLocalizedProductSchema } from "@/schemas/admin/localizedProductSchema"
import { getProductFromDraft } from "@/lib/admin/products/getProductFromDraft"
import { mapLocales } from "@/lib/i18n/mapLocales"
import type { ICategory } from "@/types/admin/category"
import type { IProduct, TLocalizedProductInput } from "@/types/admin/product"
import type { TSaveCatalogProduct } from "@/types/admin/catalogDialog"
import type { TLocale } from "@/types/locale"
import { useProductFormErrors } from "@/hooks/admin/useProductFormErrors"
import { useCatalogImageDraft } from "@/hooks/admin/useCatalogImageDraft"

interface IProps {
  categories: ICategory[]
  initialProduct?: IProduct
  initialImage?: File
  draft?: IProduct
  onAddProduct: TSaveCatalogProduct
  onCancel: () => void
  available?: boolean
  pending: boolean
  saving: boolean
  menuId: string
  sortOrder: number
}
const ProductForm = ({
  onAddProduct,
  onCancel,
  categories,
  initialProduct,
  initialImage,
  draft,
  available,
  sortOrder,
  pending,
  saving,
  menuId,
}: IProps): ReactElement => {
  const locale = useLocale()
  const [language, setLanguage] = useState<TLocale>(locale)
  const submission = useRef(0)
  const changesAvailability = useRef(false)
  const photo = useCatalogImageDraft(
    initialImage,
    Boolean(initialProduct?.imageKey && draft?.imageKey === null)
  )

  const creating = saving && !initialProduct

  const defaults = draft ?? initialProduct
  const translations = mapLocales((language) => ({
    name: defaults?.translations[language].name ?? "",
    description: defaults?.translations[language].description ?? "",
  }))

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setFocus,
    setError,
    formState: { errors },
  } = useForm<TLocalizedProductInput>({
    resolver: zodResolver(createLocalizedProductSchema(categories.map((category) => category.id))),
    shouldFocusError: false,
    defaultValues: {
      translations,
      categoryId: defaults?.categoryId ?? categories[0]?.id ?? "",
      price: defaults ? (defaults.priceTetri / 100).toFixed(2) : "",
      available: draft?.available ?? available ?? defaults?.available ?? true,
    },
  })

  const availableDraft = useWatch({ control, name: "available" })
  const { revealError, revealServerErrors } = useProductFormErrors({
    menuId,
    language,
    setLanguage,
    setError,
    setFocus,
  })

  const save = async (values: TLocalizedProductInput): Promise<void> => {
    if (pending || photo.checking) {
      return
    }

    changesAvailability.current ||= available !== undefined && values.available !== available
    const revision = ++submission.current
    const formSnapshot = JSON.stringify(getValues())
    const photoRevision = photo.getRevision()
    const draftMatches = (): boolean =>
      revision === submission.current &&
      JSON.stringify(getValues()) === formSnapshot &&
      photo.getRevision() === photoRevision

    const success = await onAddProduct(
      getProductFromDraft({
        values,
        imageURL: photo.removed ? null : (initialProduct?.imageURL ?? null),
        imageRemoved: photo.removed,
        locale,
        sortOrder,
        initialProduct,
      }),
      {
        image: photo.file,
        keepImage: !photo.removed,
        applyAvailabilityToLocations: changesAvailability.current,
        draftMatches,
      }
    )

    if (!success && draftMatches()) {
      revealServerErrors()
    }
  }

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    void handleSubmit(save, revealError)(event)
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      autoComplete="off"
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]">
        <fieldset
          disabled={creating}
          className="min-w-0"
        >
          <CatalogImageField
            hasImage={Boolean(initialProduct?.imageKey) && !photo.removed}
            imageURL={photo.removed ? null : (initialProduct?.imageURL ?? null)}
            name={initialProduct?.name}
            photo={photo}
            disabled={creating}
          />
          <div className="space-y-5 px-5 pt-3 pb-7">
            <div className="flex items-start justify-between gap-3">
              <ProductPriceField
                control={control}
                error={errors.price?.message}
              />
              <ProductAvailability
                available={availableDraft}
                size="default"
                className="mt-2"
              />
            </div>
            <ProductTranslationFields
              language={language}
              onLanguageChange={setLanguage}
              register={register}
              errors={errors}
            />
            <ProductCategoryPicker
              control={control}
              categories={categories}
              disabled={creating}
            />
          </div>
        </fieldset>
      </div>
      <ProductEditFooter
        control={control}
        menuId={menuId}
        existing={Boolean(initialProduct)}
        blocked={pending || photo.checking}
        saving={saving}
        onCancel={onCancel}
      />
    </form>
  )
}

export default ProductForm
