import assert from "node:assert/strict"
import { test } from "node:test"
import { readBackendPages } from "@/api/server/readBackendPages"
import { getMockPage } from "@/api/mock/catalog/getMockPage"

test("follows backend offsets through the last page", async () => {
  const rows = Array.from({ length: 205 }, (_, index) => index)
  const offsets: number[] = []
  const result = await readBackendPages(async (limit, offset) => {
    offsets.push(offset)

    return getMockPage(rows, limit, offset)
  })

  assert.deepEqual(offsets, [0, 100, 200])
  assert.deepEqual(result, rows)
})

test("rejects a backend page that repeats an offset or cannot advance", async () => {
  await assert.rejects(
    readBackendPages(async (limit) => ({
      items: Array.from({ length: limit }, (_, index) => index),
      pagination: { limit, offset: 0, hasMore: true },
    })),
    /Invalid backend pagination/
  )
  await assert.rejects(
    readBackendPages(async (limit, offset) => ({
      items: [],
      pagination: { limit, offset, hasMore: true },
    })),
    /Invalid backend pagination/
  )
})
