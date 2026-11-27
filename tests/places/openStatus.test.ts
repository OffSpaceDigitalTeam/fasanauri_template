import assert from "node:assert/strict"
import { test } from "node:test"

import { isPlaceOpen } from "@/lib/places/isPlaceOpen"

test("opening status uses location time and exact opening and closing boundaries", () => {
  const hours = [{ weekday: 4, opensAt: "10:00:30", closesAt: "22:00:00" }]
  const timezone = "Asia/Tbilisi"
  assert.equal(isPlaceOpen(hours, timezone, Date.parse("2026-11-19T05:59:59Z")), false)
  assert.equal(isPlaceOpen(hours, timezone, Date.parse("2026-11-19T06:00:30Z")), true)
  assert.equal(isPlaceOpen(hours, timezone, Date.parse("2026-11-19T17:59:59Z")), true)
  assert.equal(isPlaceOpen(hours, timezone, Date.parse("2026-11-19T18:00:00Z")), false)
  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-19T06:00:30Z")), false)
})

test("missing days and breaks between multiple daily intervals are closed", () => {
  const hours = [
    { weekday: 4, opensAt: "10:00", closesAt: "12:00" },
    { weekday: 4, opensAt: "14:00", closesAt: "22:00" },
  ]

  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-19T13:00:00Z")), false)
  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-19T14:00:00Z")), true)
  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-20T14:00:00Z")), false)
  assert.equal(isPlaceOpen([], "UTC", Date.parse("2026-11-19T14:00:00Z")), false)
})

test("overnight hours continue into the next day including the end of the week", () => {
  const hours = [{ weekday: 6, opensAt: "22:00:00", closesAt: "02:00:00" }]
  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-21T23:00:00Z")), true)
  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-22T01:59:59Z")), true)
  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-22T02:00:00Z")), false)
  assert.equal(isPlaceOpen(hours, "UTC", Date.parse("2026-11-22T23:00:00Z")), false)
})
