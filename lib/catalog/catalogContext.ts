"use client"

import { createContext } from "react"
import type { ICatalogContext } from "@/types/catalog"

export const catalogContext = createContext<Promise<ICatalogContext | null> | null>(null)
