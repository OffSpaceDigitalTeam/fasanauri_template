import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { pathFor } from "./helpers.mjs"

export const checkPreferences = async (request) => {
  const browserEnglish = await request("/", { headers: { "accept-language": "en-US,en;q=0.9" } })
  assert.equal(new URL(browserEnglish.headers.get("location"), "http://localhost").pathname, "/en")
  const browserRussian = await request("/admin", {
    headers: { "accept-language": "ru-RU,ru;q=0.9" },
  })

  assert.equal(
    new URL(browserRussian.headers.get("location"), "http://localhost").pathname,
    "/ru/admin"
  )
  const saved = await request("/", {
    headers: { cookie: "NEXT_LOCALE=ru", "accept-language": "en-US,en;q=0.9" },
  })

  assert.equal(new URL(saved.headers.get("location"), "http://localhost").pathname, "/ru")
  const georgian = await request("/admin", {
    headers: { cookie: "NEXT_LOCALE=ka", "accept-language": "ru" },
  })

  assert.equal(georgian.status, 200)
  const fallback = await request("/admin", { headers: { "accept-language": "fr-FR,fr;q=0.9" } })
  assert.equal(fallback.status, 200)

  for (const locale of ["ka", "en", "ru"]) {
    const response = await request(pathFor(locale), {
      headers: { cookie: `NEXT_LOCALE=${locale}` },
    })

    const html = await response.text()
    const { Admin: copy, Common: common } = JSON.parse(
      await readFile(new URL(`../../messages/${locale}.json`, import.meta.url), "utf8")
    )

    assert.match(html, new RegExp(`<html lang="${locale}"`))
    assert.ok(html.includes(`>${copy.loginTitle}</h1>`))
    assert.match(html, /aria-controls="password"/)
    assert.doesNotMatch(
      html,
      /active:not-aria-\[haspopup\]:translate-y-px|OffSpace Digital|platformHeadline/
    )
    assert.ok(html.includes(`>${common.brand}</span>`), `Missing storefront branding for ${locale}`)
  }

  console.log("Saved and browser locale selection passed in ka/en/ru.")
}
