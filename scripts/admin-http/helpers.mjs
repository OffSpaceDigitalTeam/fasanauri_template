import assert from "node:assert/strict"

const decode = (text) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")

export const actionData = (html) => {
  const data = new FormData()

  for (const match of html.matchAll(/<input\b[^>]*>/g)) {
    const name = match[0].match(/\bname="([^"]+)"/)?.[1]
    const value = match[0].match(/\bvalue="([^"]*)"/)?.[1] ?? ""

    if (name?.startsWith("$ACTION_")) {
      data.append(decode(name), decode(value))
    }
  }

  assert.ok([...data.keys()].length > 0, "Server action was not rendered")

  return data
}
export const sessionCookies = (response) =>
  response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .filter((value) => value.startsWith("sb-"))
    .join("; ")
export const pathFor = (locale, path = "") => `${locale === "ka" ? "" : `/${locale}`}/admin${path}`

export const redirectPath = async (response) => {
  const location =
    response.headers.get("location") ??
    (await response.text()).match(/<meta[^>]+http-equiv="refresh" content="\d+;url=([^"]+)"/i)?.[1]

  assert.ok(location, `Expected a redirect from ${response.url}`)
  const destination = new URL(decode(location), response.url)

  return destination.pathname + destination.search
}

export const waitForServer = async (origin, process) => {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (process.exitCode !== null) {
      throw new Error("Production server exited")
    }

    try {
      const response = await fetch(`${origin}/en/admin`, { redirect: "manual" })

      if (response.status < 500) {
        return
      }
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, 200))
  }

  throw new Error("Production server did not start")
}
