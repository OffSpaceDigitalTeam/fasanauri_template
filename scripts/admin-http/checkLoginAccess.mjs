import assert from "node:assert/strict"
import { actionData, sessionCookies } from "./helpers.mjs"

export const checkLoginAccess = async (request, origin, fixture) => {
  fixture.state.forbidden = true

  try {
    for (const [message, code] of [
      ["No active staff membership for this restaurant", "apiMembershipRequired"],
      ["Owner role required", "apiOwnerRequired"],
    ]) {
      fixture.state.forbiddenMessage = message
      const form = actionData(await (await request("/en/admin")).text())
      form.set("email", "owner@example.test")
      form.set("password", "fixture-password")
      const response = await request("/en/admin", {
        method: "POST",
        headers: { origin },
        body: form,
      })

      assert.equal(response.status, 200)
      assert.match(await response.text(), new RegExp(`"error":"${code}"`))
      assert.equal(
        (
          await request(`/api/admin?menuId=${fixture.ids.menuId}`, {
            headers: { cookie: sessionCookies(response) },
          })
        ).status,
        401
      )
    }
  } finally {
    fixture.state.forbidden = false
    fixture.state.forbiddenMessage = "private membership detail"
  }

  console.log("Login membership/role failures remain denied and clear the local session.")
}
