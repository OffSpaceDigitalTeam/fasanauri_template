"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { ClipboardList, LayoutGrid } from "lucide-react"

import { Link, usePathname } from "@/i18n/adminNavigation"
import { useCompany } from "@/hooks/admin/useCompany"
import { useCompanyScope } from "@/hooks/admin/useCompanyScope"
import { cn } from "@/lib/utils"

const links = [
  { path: "", label: "orders", icon: ClipboardList },
  { path: "/menu", label: "menu", icon: LayoutGrid },
] as const

const AdminNavigation = (): ReactElement => {
  const pathname = usePathname()
  const t = useTranslations("Admin")
  const { company } = useCompany()
  const { location } = useCompanyScope()
  const rootPath = `/admin/${company.id}`

  return (
    <nav
      aria-label={t("admin")}
      className="relative isolate grid shrink-0 grid-cols-2 rounded-xl bg-muted/60 p-1"
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-1 left-1 -z-10 w-[calc(50%-0.25rem)] rounded-lg bg-background shadow-sm ring-1 ring-border/50 transition-transform duration-350 ease-in-out motion-reduce:transition-none",
          pathname === `${rootPath}/menu` && "translate-x-full"
        )}
      />
      {links.map(({ path, label, icon: Icon }) => {
        const destination = `${rootPath}${path}`
        const active = pathname === destination

        return (
          <Link
            key={label}
            href={{ pathname: destination, query: location ? { place: location.id } : {} }}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-ring sm:px-5",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon
              aria-hidden
              className="size-4"
            />
            {t(label)}
          </Link>
        )
      })}
    </nav>
  )
}

export default AdminNavigation
