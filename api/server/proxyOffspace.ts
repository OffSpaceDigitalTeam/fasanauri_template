import "server-only"

import { requestOffspace } from "@/api/server/requestOffspace"

export const proxyOffspace = async (
  path: string,
  fallback: () => Promise<unknown>,
  body?: unknown
): Promise<Response> => {
  const upstream = await requestOffspace(path, body)

  if (!upstream) {
    return Response.json(await fallback(), { headers: { "Cache-Control": "no-store" } })
  }

  const text = await upstream.text()
  const token = process.env.OFFSPACE_BACKEND_RESTAURANT_TOKEN
  // preserves backend diagnostics while preventing accidental credential echoes.
  const safeBody = token ? text.replaceAll(token, "[redacted]") : text

  return new Response([204, 205, 304].includes(upstream.status) ? null : safeBody, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  })
}
