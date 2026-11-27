import assert from "node:assert/strict"
import { test } from "node:test"
import { createElement } from "react"
import type { ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"

import PlaceGallery from "@/components/features/places/about/PlaceGallery"
import { getMockLocations } from "@/api/mock/catalog/getMockLocations"
import { getPlaceGallery } from "@/api/mock/places/getPlaceGallery"
import { getPlace } from "@/api/adapters/getPlace"
import { getLocaleMessages } from "@/lib/i18n/getLocaleMessages"

test("a single location image has no carousel semantics or controls while multiple images do", async () => {
  for (const location of getMockLocations().slice(0, 2)) {
    const place = getPlace(location)
    const images = await getPlaceGallery(place)
    // the intl provider requires children in its props type when rendering without jsx.
    const providerProps: ComponentProps<typeof NextIntlClientProvider> = {
      locale: "en",
      timeZone: "Asia/Tbilisi",
      messages: getLocaleMessages("en"),
      children: createElement(PlaceGallery, {
        place,
        images,
        initialTime: Date.parse("2026-11-19T10:00:00Z"),
      }),
    }

    const html = renderToStaticMarkup(createElement(NextIntlClientProvider, providerProps))
    assert.equal(html.includes('aria-roledescription="carousel"'), images.length > 1)
    assert.equal(html.includes('aria-label="Previous image"'), images.length > 1)
    assert.equal(html.includes('aria-label="Next image"'), images.length > 1)
    assert.equal((html.match(/<img\b/g) ?? []).length, images.length)
    assert.ok(html.includes("Open now"))
    assert.ok(html.includes(place.mapsURL.replaceAll("&", "&amp;")))
    assert.equal(html.includes("Placeholder location"), false)
  }
})
