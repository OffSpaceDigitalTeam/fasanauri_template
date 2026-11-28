import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { fixtureId } from "./fixtureId.mjs"
import { pathFor, redirectPath } from "./helpers.mjs"

export const checkAccessPage = async (request, locale, cookie, fixture) => {
  const entryPath = pathFor(locale)
  const accessPath = pathFor(locale, "/access")
  const outagePath = `${accessPath}?reason=apiUnavailable`
  const headers = { cookie: `${cookie}; NEXT_LOCALE=${locale}` }
  const { Admin: copy, Common: common } = JSON.parse(
    await readFile(new URL(`../../messages/${locale}.json`, import.meta.url), "utf8")
  )

  fixture.state.unavailable = true

  try {
    const failed = await request(entryPath, { headers })
    assert.equal(await redirectPath(failed), outagePath)
    const page = await request(outagePath, { headers })
    assert.equal(page.status, 200)
    const html = await page.text()
    assert.ok(html.includes(`<html lang="${locale}"`))
    assert.ok(html.includes(`>${copy.accessUnavailableTitle}</h1>`))
    assert.ok(html.includes(copy.accessUnavailableDescription))
    assert.ok(html.includes(`aria-label="${common.language}"`))
    assert.ok(html.includes(`aria-label="${common.toggleTheme}"`))
    assert.ok(html.includes(`aria-label="${copy.signOut}"`))
    assert.match(html, new RegExp(`<a href="${entryPath}"[^>]*>${copy.retry}</a>`))
    assert.doesNotMatch(html, /private database detail|fixture-restaurant-token|access_token/)

    const denied = await request(`${accessPath}?reason=apiMembershipRequired`, { headers })
    assert.equal(denied.status, 200)
    const deniedHTML = await denied.text()
    assert.ok(deniedHTML.includes(`>${copy.accessDeniedTitle}</h1>`))
    assert.ok(deniedHTML.includes(copy.apiMembershipRequired))
  } finally {
    fixture.state.unavailable = false
  }

  fixture.state.membershipRestaurantId = fixtureId(99)

  try {
    const failed = await request(entryPath, { headers })
    assert.equal(await redirectPath(failed), `${accessPath}?reason=apiForbidden`)
    const catalog = await request(`/api/admin?menuId=${fixture.ids.menuId}`, { headers })
    assert.equal(catalog.status, 403)
    assert.deepEqual(await catalog.json(), { code: "apiForbidden", issues: [] })
  } finally {
    fixture.state.membershipRestaurantId = fixture.ids.restaurantId
  }

  const retried = await request(entryPath, { headers })
  assert.equal(await redirectPath(retried), pathFor(locale, `/${fixture.ids.restaurantId}`))
}
