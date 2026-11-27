import { getLocale } from "next-intl/server"
import { getLocations } from "@/api/server/getLocations"
import { getLocationMenu } from "@/api/server/getLocationMenu"
import { getLocationMenuItems } from "@/api/server/getLocationMenuItems"
import { getMenuData } from "@/api/adapters/getMenuData"
import MenuBrowser from "@/components/features/menu/MenuBrowser"
import type { ReactElement } from "react"
interface IProps {
  searchParams: PageProps<"/[locale]">["searchParams"]
}
const InitialMenu = async ({ searchParams }: IProps): Promise<ReactElement> => {
  const [params, locations, locale] = await Promise.all([searchParams, getLocations(), getLocale()])
  const location = locations.find((item) => item.id === params.place) ?? locations[0]

  if (!location) {
    throw new Error("No active locations")
  }

  const [menu, items] = await Promise.all([
    getLocationMenu(location.id, locale),
    getLocationMenuItems(location.id, locale),
  ])

  return (
    <MenuBrowser
      key={`${location.id}:${locale}`}
      initialData={getMenuData(menu, items)}
      locationId={location.id}
    />
  )
}

export default InitialMenu
