import "server-only"

import { connection } from "next/server"

import { MENU_CACHE_SECONDS, LOCATIONS_CACHE_SECONDS, RESTAURANT_CACHE_SECONDS } from "@/constants"
import { STOREFRONT_MENU_CACHE_TAG } from "@/constants/catalogCache"
import { ApiError } from "@/api/apiError"

export const requestOffspace = async (path: string, body?: unknown): Promise<Response | null> => {
  await connection()

  const baseURL = process.env.OFFSPACE_BACKEND_API_URL
  const token = process.env.OFFSPACE_BACKEND_RESTAURANT_TOKEN

  if (!baseURL && !token) {
    return null
  }

  if (!baseURL || !token) {
    throw new ApiError(503, "Backend configuration is incomplete")
  }

  try {
    const url = new URL(baseURL)

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new ApiError(503, "Invalid backend configuration")
    }

    const menuRead = path.startsWith("/locations/") && path.includes("/menu")
    const cacheSeconds =
      body !== undefined
        ? 0
        : path === "/restaurant"
          ? RESTAURANT_CACHE_SECONDS
          : path === "/locations" || path.startsWith("/locations?")
            ? LOCATIONS_CACHE_SECONDS
            : menuRead
              ? MENU_CACHE_SECONDS
              : 0

    return await fetch(`${url.href.replace(/\/$/, "")}/v1${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: cacheSeconds > 0 ? "force-cache" : "no-store",
      ...(cacheSeconds > 0
        ? {
            next: {
              revalidate: cacheSeconds,
              tags: menuRead ? [STOREFRONT_MENU_CACHE_TAG] : undefined,
            },
          }
        : {}),
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    })
  } catch {
    throw new ApiError(503, "Backend is unavailable")
  }
}
