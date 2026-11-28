import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { readFile } from "node:fs/promises"
import { startFixtures } from "./admin-http/fixtures.mjs"
import {
  actionData,
  redirectPath,
  sessionCookies,
  pathFor,
  waitForServer,
} from "./admin-http/helpers.mjs"
import { checkCatalog } from "./admin-http/checkCatalog.mjs"
import { checkCatalogImages } from "./admin-http/checkCatalogImages.mjs"
import { checkCategoryImages } from "./admin-http/checkCategoryImages.mjs"
import { checkPreferences } from "./admin-http/checkPreferences.mjs"
import { checkLoginAccess } from "./admin-http/checkLoginAccess.mjs"
import { checkAccessPage } from "./admin-http/checkAccessPage.mjs"
import { checkStaffCatalog } from "./admin-http/checkStaffCatalog.mjs"
import { checkMenuAvailability } from "./admin-http/checkMenuAvailability.mjs"

const origin = process.env.HTTP_CHECK_ORIGIN ?? "http://localhost:3007"
const target = new URL(origin)
assert.ok(["localhost", "127.0.0.1"].includes(target.hostname), "HTTP checks must use loopback")
const fixture = await startFixtures()
const app = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--port",
    target.port || "3007",
    "--hostname",
    target.hostname,
  ],
  {
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      NODE_ENV: "production",
      OFFSPACE_BACKEND_API_URL: fixture.origin,
      OFFSPACE_BACKEND_RESTAURANT_TOKEN: fixture.restaurantToken,
      SUPABASE_URL: fixture.origin,
      SUPABASE_PUBLISHABLE_KEY: "fixture-publishable-key",
    },
  }
)

let output = ""
app.stdout.on("data", (chunk) => {
  output += chunk.toString()
})
app.stderr.on("data", (chunk) => {
  output += chunk.toString()
})
const request = (path, options = {}) =>
  fetch(`${origin}${path}`, { redirect: "manual", ...options })

const cartLabelFor = async (locale) => {
  const { Cart: cart } = JSON.parse(
    await readFile(new URL(`../messages/${locale}.json`, import.meta.url), "utf8")
  )

  return `aria-label="${cart.open.split("{count")[0]}`
}

try {
  await waitForServer(origin, app)

  for (const locale of ["ka", "en", "ru"]) {
    const cartLabel = await cartLabelFor(locale)
    const response = await request(pathFor(locale))
    assert.equal(
      response.status,
      200,
      `Admin entry: ${locale}, location: ${response.headers.get("location")}`
    )
    const html = await response.text()
    assert.match(html, new RegExp(`lang="${locale}"`))
    assert.match(response.headers.get("cache-control"), /no-store/)
    assert.match(html, /name="robots" content="noindex, nofollow"/)
    assert.match(html, /name="password"/)
    assert.ok(!html.includes(cartLabel), `Cart rendered on the ${locale} admin entry`)
    assert.doesNotMatch(
      html,
      /fixture-restaurant-token|fixture-publishable-key|access_token|\/manifest\.webmanifest|\/cart(?:[?"'])/
    )
    const guest = await request(pathFor(locale, `/${fixture.ids.restaurantId}/menu`))
    assert.equal(await redirectPath(guest), pathFor(locale))
    const storefront = await request(`/${locale}/cart`)
    assert.equal(storefront.status, 200)
    const storefrontHTML = await storefront.text()

    assert.ok(storefrontHTML.includes(cartLabel), `Missing cart in the ${locale} storefront`)
    assert.ok(storefrontHTML.includes(`/${locale}/manifest.webmanifest`))
  }

  await checkPreferences(request)
  await checkLoginAccess(request, origin, fixture)
  assert.equal((await request("/api/admin?menuId=not-a-uuid")).status, 401)
  assert.equal(
    (
      await request("/api/admin", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: "{}",
      })
    ).status,
    401
  )
  assert.equal(
    (
      await request(`/api/admin?menuId=${fixture.ids.menuId}`, {
        headers: { cookie: "restaurant-admin-session=pasanauri" },
      })
    ).status,
    401
  )

  const loginHTML = await (await request("/en/admin")).text()
  const invalid = actionData(loginHTML)
  invalid.set("email", "owner@example.test")
  invalid.set("password", "incorrect")
  assert.equal(
    (await request("/en/admin", { method: "POST", headers: { origin }, body: invalid })).status,
    200
  )

  for (const locale of ["ka", "en", "ru"]) {
    const cartLabel = await cartLabelFor(locale)
    const login = actionData(await (await request(pathFor(locale))).text())
    login.set("email", "owner@example.test")
    login.set("password", "fixture-password")
    const signedIn = await request(pathFor(locale), {
      method: "POST",
      headers: { origin },
      body: login,
    })

    assert.equal(signedIn.status, 303)
    const cookie = sessionCookies(signedIn)
    assert.ok(cookie)
    assert.ok(
      signedIn.headers
        .getSetCookie()
        .filter((value) => value.startsWith("sb-"))
        .every(
          (value) => /HttpOnly/i.test(value) && /Secure/i.test(value) && /SameSite=lax/i.test(value)
        )
    )
    const companyPath = pathFor(locale, `/${fixture.ids.restaurantId}`)
    assert.equal(
      await redirectPath(await request(pathFor(locale), { headers: { cookie } })),
      companyPath
    )
    const orders = await request(companyPath, { headers: { cookie } })
    assert.equal(orders.status, 200)
    const html = await orders.text()
    assert.match(orders.headers.get("cache-control"), /no-store/)
    assert.ok(html.includes("data-admin-header"))
    assert.ok(
      html.includes(`href="/${locale}?place=${fixture.ids.locationId}"`),
      `Storefront link should preserve the ${locale} locale and selected location`
    )
    assert.ok(!html.includes(cartLabel), `Cart rendered on the ${locale} admin orders page`)
    assert.doesNotMatch(
      html,
      /fixture-restaurant-token|fixture-publishable-key|access_token|refresh_token|OnlineOrderingToggle|Admin\.onlineOrdering|Admin\.orderingUnavailable|\/manifest\.webmanifest|\/cart(?:[?"'])/
    )

    if (locale === "en") {
      assert.match(html, /Ordering data is currently unavailable from the backend/)
    }

    assert.equal(
      await redirectPath(
        await request(pathFor(locale, "/00000000-0000-4000-8000-000000000099/menu"), {
          headers: { cookie },
        })
      ),
      companyPath
    )
    const menuPage = await request(`${companyPath}/menu?place=${fixture.ids.locationId}`, {
      headers: { cookie },
    })

    assert.equal(menuPage.status, 200)
    const menuHTML = await menuPage.text()
    assert.ok(menuHTML.includes("data-menu-workspace"))
    assert.ok(!menuHTML.includes(cartLabel), `Cart rendered on the ${locale} admin menu`)
    assert.ok(
      !menuHTML.includes("/manifest.webmanifest"),
      `Storefront manifest rendered on the ${locale} admin menu`
    )
    await checkAccessPage(request, locale, cookie, fixture)

    if (locale === "en") {
      await checkCatalog(origin, cookie, fixture)
      await checkCatalogImages(origin, cookie, fixture)
      await checkCategoryImages(origin, cookie, fixture)
      await checkStaffCatalog(origin, cookie, fixture)
      await checkMenuAvailability(origin, cookie, fixture)
      const expired = fixture.issueSession(true)
      const authCookie = `sb-127-auth-token=base64-${Buffer.from(JSON.stringify(expired)).toString("base64url")}`
      const refreshed = await request(companyPath, { headers: { cookie: authCookie } })
      assert.equal(refreshed.status, 200)
      assert.ok(refreshed.headers.getSetCookie().some((value) => value.startsWith("sb-")))
    }

    const signOut = actionData(html)
    const signedOut = await request(companyPath, {
      method: "POST",
      headers: { origin, cookie },
      body: signOut,
    })

    assert.equal(signedOut.status, 303)
    assert.equal(signedOut.headers.get("location"), pathFor(locale))
    const cleared = sessionCookies(signedOut)
    assert.equal(
      (await request("/api/admin?menuId=" + fixture.ids.menuId, { headers: { cookie: cleared } }))
        .status,
      401
    )
  }

  console.log(
    "Production HTTP checks passed in ka/en/ru: routes, Supabase login/refresh/sign-out, cookie flags, secret exclusion, guest protection and access page recovery."
  )
  console.log(
    "These checks use isolated test services; they do not verify a deployed backend or database."
  )
} catch (error) {
  console.error(output.replace(/(access_token|refresh_token)\S*/g, "[redacted]"))
  throw error
} finally {
  app.kill()
  await new Promise((resolve) => fixture.server.close(resolve))
}
