import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./i18n/request.ts")

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.108"], // for testing on mobile during local development
  // preserves the same origin when a locale rewrite starts on a loopback address.
  skipProxyUrlNormalize: true,
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "same-origin" },
      {
        key: "Content-Security-Policy",
        value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
      },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ]

    return ["/admin/:path*", "/:locale(ka|en|ru)/admin/:path*", "/api/admin"].map((source) => ({
      source,
      headers,
    }))
  },
  experimental: {
    globalNotFound: true,
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default withNextIntl(nextConfig)
