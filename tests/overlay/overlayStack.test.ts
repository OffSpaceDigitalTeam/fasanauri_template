import assert from "node:assert/strict"
import { test } from "node:test"

import { createOverlayStack } from "@/lib/overlay/createOverlayStack"
import type { TOverlayKind } from "@/types/overlay"

test("dismissing overlays closes the most recently opened one first", () => {
  const orders = [
    ["sheet", "dialog"],
    ["dialog", "sheet"],
  ] as const

  for (const order of orders) {
    const stack = createOverlayStack()
    const dismissed: TOverlayKind[] = []

    for (const kind of order) {
      const unregister = stack.register({
        id: kind,
        kind,
        dismiss: () => {
          dismissed.push(kind)
          unregister()
        },
      })
    }

    stack.dismissLatest()
    assert.deepEqual(dismissed, [order[1]])
    assert.equal(stack.getSnapshot().length, 1)
    stack.dismissLatest()
    assert.deepEqual(dismissed, [order[1], order[0]])
    assert.deepEqual(stack.getSnapshot(), [])
  }
})

test("a replaced dialog becomes newest and cleanup from its old instance leaves it open", () => {
  const stack = createOverlayStack()
  const first = stack.register({ id: "product", kind: "dialog", dismiss: () => {} })
  const sheet = stack.register({ id: "order", kind: "sheet", dismiss: () => {} })
  const next = stack.register({ id: "product", kind: "dialog", dismiss: () => {} })
  first()
  assert.deepEqual(
    stack.getSnapshot().map(({ id }) => id),
    ["order", "product"]
  )
  next()
  assert.equal(stack.getSnapshot().at(-1)?.kind, "sheet")
  sheet()
  assert.deepEqual(stack.getSnapshot(), [])
})
