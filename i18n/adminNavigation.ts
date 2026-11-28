import { createNavigation } from "next-intl/navigation"

import { adminRouting } from "@/i18n/routing"

export const { Link, usePathname, getPathname } = createNavigation(adminRouting)
