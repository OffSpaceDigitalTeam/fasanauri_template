import assert from "node:assert/strict"
import { test } from "node:test"

import { observeSections } from "@/lib/legal/observeSections"

test("clicked anchors stay highlighted through intermediate sections and manual input resumes tracking", (context) => {
  const originals = ["window", "document", "requestAnimationFrame", "cancelAnimationFrame"].map(
    (key) => ({ key, descriptor: Object.getOwnPropertyDescriptor(globalThis, key) })
  )

  const events = new EventTarget()
  const ids = ["overview", "use", "information", "contact"]
  const updates: string[] = []
  const frames = new Map<number, FrameRequestCallback>()
  const scrolls: ScrollIntoViewOptions[] = []
  const focused: string[] = []
  const location = new URL("http://localhost/en/terms?place=sample")
  let scrollY = 0
  let nextFrame = 0
  let reducedMotion = false

  context.mock.timers.enable({ apis: ["setTimeout"] })

  const flushFrames = (): void => {
    for (const [id, callback] of frames) {
      frames.delete(id)
      callback(0)
    }
  }

  const scrollTo = (position: number): void => {
    scrollY = position
    events.dispatchEvent(new Event("scroll"))
    flushFrames()
  }

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: Object.assign(events, {
      get scrollY(): number {
        return scrollY
      },
      innerHeight: 800,
      location,
      history: {
        pushState: (_state: unknown, _title: string, url: URL): void => {
          location.href = url.href
        },
      },
      matchMedia: (): { matches: boolean } => ({ matches: reducedMotion }),
    }),
  })
  // keep the fake viewport synchronized with the observable scroll position.
  Object.defineProperty(events, "scrollY", { get: (): number => scrollY })
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      documentElement: { scrollHeight: 4000 },
      getElementById: (id: string): object | null => {
        const index = ids.indexOf(id)

        return index < 0
          ? null
          : {
              getBoundingClientRect: (): { top: number } => ({ top: 150 + index * 800 - scrollY }),
              focus: (): void => {
                focused.push(id)
              },
              scrollIntoView: (options: ScrollIntoViewOptions): void => {
                scrolls.push(options)
              },
            }
      },
    },
  })
  Object.defineProperty(globalThis, "requestAnimationFrame", {
    configurable: true,
    value: (callback: FrameRequestCallback): number => {
      nextFrame += 1
      frames.set(nextFrame, callback)

      return nextFrame
    },
  })
  Object.defineProperty(globalThis, "cancelAnimationFrame", {
    configurable: true,
    value: (id: number): void => {
      frames.delete(id)
    },
  })

  const observer = observeSections(ids, (section) => updates.push(section))
  context.after(() => {
    observer.dispose()

    for (const { key, descriptor } of originals) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor)
      } else {
        Reflect.deleteProperty(globalThis, key)
      }
    }
  })
  flushFrames()
  assert.equal(updates.at(-1), "overview")
  assert.equal(observer.navigateToSection("contact"), true)
  const duringNavigation = updates.length

  for (const position of [800, 1600, 2400]) {
    scrollTo(position)
    context.mock.timers.tick(30)
  }

  assert.equal(updates.length, duringNavigation)
  assert.equal(updates.at(-1), "contact")
  assert.equal(location.hash, "#contact")
  assert.equal(location.search, "?place=sample")
  assert.deepEqual(focused, ["contact"])
  assert.equal(scrolls[0].behavior, "smooth")

  events.dispatchEvent(new Event("scrollend"))
  scrollTo(1000)
  assert.equal(updates.at(-1), "use")
  observer.navigateToSection("contact")
  scrollTo(1800)
  events.dispatchEvent(new Event("wheel"))
  flushFrames()
  assert.equal(updates.at(-1), "information")

  reducedMotion = true
  observer.navigateToSection("overview")
  assert.equal(scrolls.at(-1)?.behavior, "instant")
  context.mock.timers.tick(200)
  scrollTo(1000)
  assert.equal(updates.at(-1), "use")
  assert.equal(observer.navigateToSection("missing"), false)
  observer.dispose()
  const afterDispose = updates.length
  scrollTo(1800)
  assert.equal(updates.length, afterDispose)
})
