import "server-only"
import { parseApiConfig } from "@/api/server/admin/parseApiConfig"

export const getSupabaseConfig = (): { baseURL: string; token: string } => {
  return parseApiConfig(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY)
}
