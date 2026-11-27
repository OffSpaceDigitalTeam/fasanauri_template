"use client"

import type { ReactElement } from "react"

import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import MenuFilters from "@/components/features/menu/filters/MenuFilters"
import MenuResults from "@/components/features/menu/MenuResults"
import { getMenuFilters } from "@/lib/menu/getMenuFilters"
import type { IInitialMenuData } from "@/types/menu/menu"

interface IProps {
  initialData: IInitialMenuData
  locationId: string
}

const MenuBrowser = ({ initialData, locationId }: IProps): ReactElement => {
  const params = useSearchParams()
  const t = useTranslations("Menu")
  const { categories } = initialData

  const { category: requestedCategory, search } = getMenuFilters(params)
  const place = locationId
  const active = categories.find((item) => item.id === requestedCategory)
  const category = active?.id ?? ""

  return (
    <>
      <MenuFilters
        categories={categories}
        loading={false}
      />
      <main
        id="main-content"
        className="site-container flex min-h-0 flex-1 scroll-mt-80 flex-col pt-6 pb-12 sm:pt-8 sm:pb-16"
      >
        <MenuResults
          key={`${place}:${category}:${initialData.menuId}`}
          title={active?.name ?? t("all")}
          category={category}
          search={search}
          place={place}
          initialData={initialData}
        />
      </main>
    </>
  )
}

export default MenuBrowser
