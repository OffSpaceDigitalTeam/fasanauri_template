import { ApiError } from "@/api/admin/apiError"

export const parseApiConfig = (
  base: string | undefined,
  token: string | undefined
): { baseURL: string; token: string } => {
  try {
    if (!base || !token || /\s/.test(token)) {
      throw new Error()
    }

    const url = new URL(base)
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)

    if (
      (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    ) {
      throw new Error()
    }

    return { baseURL: url.origin, token }
  } catch {
    throw new ApiError(503, "apiConfiguration")
  }
}
