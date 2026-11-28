import { randomUUID } from "node:crypto"

export const issueFixtureSession = (user, sessions, expired = false) => {
  const exp = Math.floor(Date.now() / 1000) + (expired ? -60 : 3600)
  const token = [
    Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url"),
    Buffer.from(
      JSON.stringify({
        sub: user.id,
        aud: "authenticated",
        exp,
        iat: exp - 3600,
        session_id: randomUUID(),
      })
    ).toString("base64url"),
    Buffer.from(randomUUID()).toString("base64url"),
  ].join(".")

  const result = {
    access_token: token,
    refresh_token: randomUUID(),
    token_type: "bearer",
    expires_in: expired ? -60 : 3600,
    expires_at: exp,
    user,
  }

  sessions.set(result.refresh_token, result)

  return result
}
