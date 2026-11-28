"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"

import MenuScope from "@/components/admin/catalog/MenuScope"
import ProductCatalog from "@/components/admin/catalog/ProductCatalog"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"

const ProductWorkspace = (): ReactElement => {
  const t = useTranslations("Admin")
  const { menu, location } = useCompanyScope()

  return (
    <>
      <MenuScope />
      {menu ? (
        <ProductCatalog
          key={`${menu.id}:${location?.id}`}
          menuId={menu.id}
        />
      ) : (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {t("noAssignedMenu")}
        </p>
      )}
    </>
  )
}

export default ProductWorkspace
