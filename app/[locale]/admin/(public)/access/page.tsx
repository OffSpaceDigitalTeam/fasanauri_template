import { Suspense } from "react"
import type { ReactElement } from "react"

import AdminLoginSkeleton from "@/components/admin/auth/AdminLoginSkeleton"
import AccessScreen from "@/components/admin/auth/AccessScreen"

const AccessDetails = async ({
  searchParams,
}: PageProps<"/[locale]/admin/access">): Promise<ReactElement> => {
  const { reason } = await searchParams

  return <AccessScreen reason={typeof reason === "string" ? reason : undefined} />
}

const AccessPage = (props: PageProps<"/[locale]/admin/access">): ReactElement => {
  return (
    <Suspense fallback={<AdminLoginSkeleton />}>
      <AccessDetails {...props} />
    </Suspense>
  )
}

export default AccessPage
