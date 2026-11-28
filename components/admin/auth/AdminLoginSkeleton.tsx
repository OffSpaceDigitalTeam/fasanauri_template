import type { ReactElement } from "react"
import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ADMIN_LOGIN_AREA_CLASS_NAME,
  ADMIN_LOGIN_CONTENT_CLASS_NAME,
  ADMIN_LOGIN_DESCRIPTION_CLASS_NAME,
  ADMIN_LOGIN_TITLE_CLASS_NAME,
} from "@/constants/admin/loginLayout"

const AdminLoginSkeleton = (): ReactElement => {
  const t = useTranslations("Admin")

  return (
    <main
      id="main-content"
      data-admin-login-skeleton
      className={ADMIN_LOGIN_AREA_CLASS_NAME}
    >
      <section
        role="status"
        aria-label={t("working")}
        className={ADMIN_LOGIN_CONTENT_CLASS_NAME}
      >
        <div aria-hidden="true">
          <div className="mb-8 space-y-3">
            <Skeleton className="w-fit max-w-full">
              <span className={`invisible block ${ADMIN_LOGIN_TITLE_CLASS_NAME}`}>
                {t("loginTitle")}
              </span>
            </Skeleton>
            <Skeleton>
              <span className={`invisible block ${ADMIN_LOGIN_DESCRIPTION_CLASS_NAME}`}>
                {t("loginDescription")}
              </span>
            </Skeleton>
          </div>
          <div className="space-y-6">
            <div className="space-y-2.5">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-12 w-full" />
            </div>
            <div className="space-y-2.5">
              <Skeleton className="h-3.5 w-24" />
              <div className="relative">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="absolute top-1 right-1 size-10" />
              </div>
            </div>
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </section>
    </main>
  )
}

export default AdminLoginSkeleton
