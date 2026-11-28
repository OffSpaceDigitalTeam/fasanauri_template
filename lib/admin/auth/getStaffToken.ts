import "server-only"
import { createSupabaseServer } from "@/lib/admin/auth/createSupabaseServer"
import { ApiError } from "@/api/admin/apiError"

export const getStaffToken = async (): Promise<string> => {
  const supabase = await createSupabaseServer()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    const unavailable = error && (error.status === 0 || (error.status ?? 0) >= 500)
    throw new ApiError(unavailable ? 503 : 401, unavailable ? "apiUnavailable" : "apiUnauthorized")
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session || session.user.id !== user.id) {
    throw new ApiError(401, "apiUnauthorized")
  }

  return session.access_token
}
