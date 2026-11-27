import assert from "node:assert/strict"
import { test } from "node:test"

import { LOCALES } from "@/constants"
import { getMenuFilters } from "@/lib/menu/getMenuFilters"
import { updateMenuFilters } from "@/lib/menu/updateMenuFilters"

test("changing categories removes the legacy page parameter and preserves other menu filters", (context) => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window")
  context.after(() => {
    if (originalWindow) {
      Object.defineProperty(globalThis, "window", originalWindow)
    } else {
      Reflect.deleteProperty(globalThis, "window")
    }
  })

  for (const locale of LOCALES) {
    const initial = new URL(
      `https://menu.example/${locale}?place=dolidze&category=salads&search=salad&page=3`
    )

    const location = { pathname: initial.pathname, search: initial.search }
    const entries: string[] = []
    const scrolls: ScrollToOptions[] = []
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location,
        history: {
          pushState: (_state: unknown, _title: string, href: string): void => {
            const next = new URL(href, initial)
            location.search = next.search
            entries.push(next.href)
          },
        },
        scrollTo: (options: ScrollToOptions): void => {
          scrolls.push(options)
        },
      },
    })

    for (const category of ["second-category", "third-category", "first-category"]) {
      updateMenuFilters({ category }, "push")
      const params = new URLSearchParams(location.search)
      const filters = getMenuFilters(params)
      assert.equal(params.has("page"), false)
      assert.equal(filters.place, "dolidze")
      assert.equal(filters.category, category)
      assert.equal(filters.search, "salad")
      assert.equal(new URL(entries.at(-1) ?? "").pathname, `/${locale}`)
    }

    assert.equal(entries.length, 3)
    assert.equal(scrolls.length, 3)
    updateMenuFilters({ category: "first-category" }, "push")
    assert.equal(entries.length, 3)
  }
})
