"use client"

import { useId, useState } from "react"
import type { ReactElement } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useForm } from "react-hook-form"
import type { FieldErrors } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import DetailsModal from "@/components/admin/shared/DetailsModal"
import CatalogImageField from "@/components/admin/catalog/CatalogImageField"
import CatalogFeedback from "@/components/admin/catalog/CatalogFeedback"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ICategory } from "@/types/admin/category"
import type { TSaveCatalogCategory } from "@/types/admin/catalogDialog"
import type { TLocale } from "@/types/locale"
import type { TLabelTranslations } from "@/types/admin/api/catalog"
import FormFooter from "@/components/admin/shared/FormFooter"
import FormLanguageSelect from "@/components/admin/shared/FormLanguageSelect"
import { categorySchema } from "@/schemas/admin/categorySchema"
import { LOCALES } from "@/constants"
import { useCompany } from "@/hooks/admin/useCompany"
import { useCatalogImageDraft } from "@/hooks/admin/useCatalogImageDraft"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"
import { supportsCategoryImages } from "@/lib/admin/products/supportsCategoryImages"

type TCategoryInput = { translations: TLabelTranslations }

interface IProps {
  open: boolean
  onOpenChangeComplete: (open: boolean) => void
  category?: ICategory
  draft?: ICategory
  initialImage?: File
  onClose: () => void
  onSave: TSaveCatalogCategory
  menuId: string
  pending: boolean
  sortOrder: number
}

const CategoryEditor = ({
  open,
  onOpenChangeComplete,
  category,
  draft,
  initialImage,
  onClose,
  onSave,
  sortOrder,
  menuId,
  pending,
}: IProps): ReactElement => {
  const t = useTranslations("Admin")
  const locale = useLocale()
  const formId = useId()
  const [language, setLanguage] = useState<TLocale>(locale)
  const { catalogs, getError, pendingMutation } = useCompany()
  const categoryImagesAvailable = supportsCategoryImages(catalogs[menuId]?.categories ?? [])
  const photo = useCatalogImageDraft(
    initialImage,
    Boolean(category?.imageKey && draft?.imageKey === null)
  )

  const saving =
    pendingMutation?.operation === "createCategory" ||
    pendingMutation?.operation === "updateCategory"

  const {
    register,
    handleSubmit,
    formState: { errors },
    setFocus,
    setError,
  } = useForm<TCategoryInput>({
    resolver: zodResolver(categorySchema),
    shouldFocusError: false,
    defaultValues: {
      translations: draft?.translations ?? category?.translations ?? { ka: "", en: "", ru: "" },
    },
  })

  const save = async ({ translations }: TCategoryInput): Promise<void> => {
    if (pending || photo.checking) {
      return
    }

    const success = await onSave(
      {
        id: category?.id ?? "",
        name: translations[locale],
        translations,
        sortOrder: category?.sortOrder ?? sortOrder,
        visible: category?.visible ?? true,
        imageKey: photo.removed ? null : category?.imageKey,
        imageURL: photo.removed ? null : (category?.imageURL ?? null),
      },
      {
        image: categoryImagesAvailable ? photo.file : undefined,
        removeImage: categoryImagesAvailable && photo.removed,
      }
    )

    if (!success) {
      const issues = getError(menuId)?.issues ?? []

      for (const entry of LOCALES) {
        if (issues.some((issue) => issue.path.endsWith(`translations.${entry}`))) {
          setError(`translations.${entry}`, { type: "server", message: "apiValidation" })
          setLanguage(entry)
          window.requestAnimationFrame(() => setFocus(`translations.${entry}`))
        }
      }
    }
  }

  const revealError = (validation: FieldErrors<TCategoryInput>): void => {
    const invalidLanguage = LOCALES.find((value) => validation.translations?.[value])

    if (invalidLanguage) {
      setLanguage(invalidLanguage)
      window.requestAnimationFrame(() => setFocus(`translations.${invalidLanguage}`))
    }
  }

  const error = errors.translations?.[language]

  return (
    <DetailsModal
      open={open}
      onOpenChangeComplete={onOpenChangeComplete}
      onClose={onClose}
      title={t(category ? "editCategory" : "addCategory")}
      footer={
        <>
          <CatalogFeedback
            menuId={menuId}
            inDialog
          />
          <FormFooter>
            <Button
              type="submit"
              form={formId}
              size="lg"
              disabled={pending || photo.checking}
              aria-busy={saving}
              className="aria-busy:opacity-65"
            >
              {t(saving ? "savingChanges" : "saveChanges")}
            </Button>
          </FormFooter>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit(save, revealError)}
        noValidate
        aria-busy={saving}
        className="space-y-5 p-5 pb-7 transition-opacity aria-busy:opacity-80 motion-reduce:transition-none"
      >
        {categoryImagesAvailable && (
          <CatalogImageField
            kind="category"
            hasImage={Boolean(category?.imageKey) && !photo.removed}
            imageURL={photo.removed ? null : (category?.imageURL ?? null)}
            name={category?.name}
            photo={photo}
            disabled={pending}
          />
        )}
        <FormLanguageSelect
          language={language}
          onLanguageChange={setLanguage}
        />
        <div
          className="space-y-2"
          lang={language}
        >
          <Label htmlFor="category-name">{t("name")}</Label>
          <Input
            id="category-name"
            key={language}
            {...register(`translations.${language}`)}
            className="min-h-11"
            readOnly={saving}
            aria-invalid={Boolean(error)}
            aria-describedby="category-name-error"
          />
          <p
            id="category-name-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {error?.message && t(getAdminMessageKey(error.message, "apiValidation"))}
          </p>
        </div>
      </form>
    </DetailsModal>
  )
}

export default CategoryEditor
