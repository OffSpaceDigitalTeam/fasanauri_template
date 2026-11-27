import assert from "node:assert/strict"
import { test } from "node:test"
import { createElement } from "react"
import { renderToString } from "react-dom/server"
import type { ReactElement } from "react"

import { useProductGridVirtualizer } from "@/hooks/menu/useProductGridVirtualizer"

interface IProps {
  offset?: number
  onRender?: (virtualizer: ReturnType<typeof useProductGridVirtualizer>) => void
}

const GridSnapshot = ({ offset = 0, onRender }: IProps): ReactElement => {
  const virtualizer = useProductGridVirtualizer({
    rowCount: 25,
    rowHeight: 436,
    offset,
    focusedRow: null,
  })

  onRender?.(virtualizer)

  return createElement(
    "div",
    { style: { height: virtualizer.getTotalSize() } },
    virtualizer
      .getVirtualItems()
      .map((row) =>
        createElement("div", { key: row.key, "data-index": row.index }, String(row.start))
      )
  )
}

test("initial virtual rows match server HTML even when the browser restores document scroll", () => {
  const serverHTML = renderToString(createElement(GridSnapshot))
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window")
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document")

  try {
    Object.defineProperty(globalThis, "document", { configurable: true, value: {} })

    for (const scrollY of [0, 2616, 10464]) {
      Object.defineProperty(globalThis, "window", { configurable: true, value: { scrollY } })
      assert.equal(renderToString(createElement(GridSnapshot)), serverHTML)
    }
  } finally {
    if (originalWindow) {
      Object.defineProperty(globalThis, "window", originalWindow)
    } else {
      Reflect.deleteProperty(globalThis, "window")
    }

    if (originalDocument) {
      Object.defineProperty(globalThis, "document", originalDocument)
    } else {
      Reflect.deleteProperty(globalThis, "document")
    }
  }
})

test("a category grid added below the fold takes the current window scroll position", (context) => {
  const scrollY = 2616
  const writes: number[] = []
  const browser = Object.assign(new EventTarget(), {
    scrollY,
    innerWidth: 1440,
    innerHeight: 900,
    setTimeout,
    clearTimeout,
    scrollTo: ({ top = 0 }: ScrollToOptions): void => {
      writes.push(top)
    },
  })

  Object.assign(browser, { window: browser })

  for (const [name, value] of Object.entries({ window: browser, document: {} })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value })
    context.after(() => {
      if (original) {
        Object.defineProperty(globalThis, name, original)
      } else {
        Reflect.deleteProperty(globalThis, name)
      }
    })
  }

  const grids: ReturnType<typeof useProductGridVirtualizer>[] = []
  renderToString(
    createElement(GridSnapshot, { offset: 3200, onRender: (grid) => grids.push(grid) })
  )
  const [newCategory] = grids
  assert.ok(newCategory)
  context.after(newCategory._didMount())
  newCategory._willUpdate()

  assert.equal(newCategory.scrollOffset, scrollY)
  assert.deepEqual(writes, [scrollY])
})
