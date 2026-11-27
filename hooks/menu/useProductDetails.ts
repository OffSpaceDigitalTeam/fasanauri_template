"use client"

import { useEffect, useState } from "react"
import { useLocale } from "next-intl"
import { z } from "zod"
import { ApiError } from "@/api/apiError"
import { getCachedMenuItem, loadMenuItem } from "@/api/client/menuItemCache"
import { getMenuProduct } from "@/api/adapters/getMenuProduct"
import type { IProduct } from "@/types/menu/menu"

interface IReturn {
  product: IProduct | null
  error: number | null
}

const empty: IReturn = { product: null, error: null }

export const useProductDetails = (
  id: string | null,
  locationId: string,
  active: boolean
): IReturn => {
  const locale = useLocale()
  const key = `${locationId}:${locale}:${id}`
  const [result, setResult] = useState<(IReturn & { key: string }) | null>(() => {
    const item = id ? getCachedMenuItem(locationId, id, locale) : null

    return item ? { key, product: getMenuProduct(item, locationId, locale), error: null } : null
  })

  const resolvedKey = result?.key

  useEffect(() => {
    if (!active || !id || key === resolvedKey || !z.uuid().safeParse(id).success) {
      return
    }

    const controller = new AbortController()
    const load = async (): Promise<void> => {
      try {
        const item = await loadMenuItem(locationId, id, locale)

        if (!controller.signal.aborted) {
          setResult({
            key,
            product: getMenuProduct(item, locationId, locale),
            error: null,
          })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({ key, product: null, error: error instanceof ApiError ? error.status : 503 })
        }
      }
    }

    void load()

    return () => controller.abort()
  }, [active, id, key, locale, locationId, resolvedKey])

  if (id && !z.uuid().safeParse(id).success) {
    return { product: null, error: 404 }
  }

  return result && (!id || result.key === key) ? result : empty
}
