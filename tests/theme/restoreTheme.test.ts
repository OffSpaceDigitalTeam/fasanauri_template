import assert from "node:assert/strict"
import { test } from "node:test"
import { createThemeStore } from "@/lib/theme/createThemeStore"
import { restoreTheme } from "@/lib/theme/restoreTheme"

test("locale document replacement restores the saved theme and survives unavailable storage", (context) => {
  let dark = false
  let saved: string | null = "dark"
  let unavailable = false
  const root = {
    classList: {
      toggle: (_name: string, enabled: boolean): void => {
        dark = enabled
      },
    },
    style: { colorScheme: "light" },
  }

  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { documentElement: root },
  })
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (): string | null => {
        if (unavailable) {
          throw new Error("unavailable")
        }

        return saved
      },
      setItem: (_key: string, value: string): void => {
        if (unavailable) {
          throw new Error("unavailable")
        }

        saved = value
      },
    },
  })
  context.after(() => {
    Reflect.deleteProperty(globalThis, "document")
    Reflect.deleteProperty(globalThis, "localStorage")
  })
  const store = createThemeStore()

  for (const storageUnavailable of [false, false, true]) {
    unavailable = storageUnavailable
    dark = false
    root.style.colorScheme = "light"
    restoreTheme(store.getState())
    assert.equal(dark, true)
    assert.equal(root.style.colorScheme, "dark")
    assert.equal(store.getState().theme, "dark")
  }

  unavailable = false
  saved = "light"
  restoreTheme(store.getState())
  assert.equal(dark, false)
  assert.equal(root.style.colorScheme, "light")
})
