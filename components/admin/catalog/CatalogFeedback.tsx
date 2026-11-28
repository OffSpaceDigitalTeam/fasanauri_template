"use client"

import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { useCompany } from "@/hooks/admin/useCompany"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/adminNavigation"
import { CATALOG_MUTATION_TOAST } from "@/constants/admin/catalogFeedback"
import { getAdminMessageKey } from "@/lib/admin/getAdminMessageKey"

interface IProps {
  menuId: string
  inDialog?: boolean
}

const CatalogFeedback = ({ menuId, inDialog = false }: IProps): ReactElement | null => {
  const t = useTranslations("Admin")
  const { errors, loadMenu, pending, loading } = useCompany()
  const error = errors[menuId]
  const mustReload = ["apiSavedReload", "apiMutationUncertain"].includes(error?.code ?? "")
  const usesToast =
    error?.source === "mutation" &&
    error.operation &&
    Object.hasOwn(CATALOG_MUTATION_TOAST, error.operation)

  if (
    !error ||
    error.source === "append" ||
    (inDialog && error.source !== "mutation") ||
    (usesToast && !mustReload)
  ) {
    return null
  }

  return (
    <div
      role="alert"
      className={
        inDialog
          ? "shrink-0 space-y-2 border-t border-destructive/30 bg-popover px-5 py-3 text-sm"
          : "space-y-3 rounded-xl border border-destructive/40 bg-card p-4"
      }
    >
      <p>{t(getAdminMessageKey(error.code))}</p>
      {error.issues.length > 0 && (
        <ul
          className={inDialog ? "max-h-24 space-y-1 overflow-y-auto text-sm" : "space-y-1 text-sm"}
        >
          {error.issues.map((issue, index) => (
            <li key={index}>
              {issue.path}: {issue.message}
            </li>
          ))}
        </ul>
      )}
      {error.code === "apiUnauthorized" ? (
        <Link
          href="/admin"
          className="underline"
        >
          {t("signIn")}
        </Link>
      ) : !inDialog || mustReload ? (
        <Button
          variant="outline"
          disabled={pending}
          loading={loading[menuId]}
          onClick={() => void loadMenu(menuId)}
        >
          {t("reloadCatalog")}
        </Button>
      ) : null}
    </div>
  )
}

export default CatalogFeedback
