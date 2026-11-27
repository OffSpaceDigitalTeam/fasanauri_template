# Security boundaries

The customer website has no login or staff routes. Locale and location routing provide no authentication guarantee. The admin panel is a separate project.

## Backend access

`api/server` is marked server-only. `OFFSPACE_BACKEND_API_URL` and `OFFSPACE_BACKEND_RESTAURANT_TOKEN` must never be exposed through `NEXT_PUBLIC` variables, browser props, logs, or response bodies. The restaurant token is attached only to trusted backend requests. The browser calls same-origin `/api` handlers; it never calls the authenticated backend directly. Successful catalog GET responses may be shared only within their URL and restaurant credential cache key, with 60 second menu, 5 minute location and 1 hour restaurant revalidation. Token rotation changes that cache key. Cached catalog availability and prices are browsing estimates. Cart price checks, personal data and order operations are never cached.

Both variables absent selects development fixtures. Partial configuration and upstream failures fail closed. Upstream redirects are rejected, requests time out, and the paginated catalog and item detail responses are validated. Restaurant identity and cart price-check proxy responses redact credential echoes. Catalog list, overview, and detail handlers return validated data and sanitized errors. The browser keeps a bounded in-memory cache of public product details keyed by location, locale, and item. The customer routes expose public catalog reads and a read-only food price check.

Legal content remains readable when the catalog is unavailable. In that state, the shared shell has no catalog context and exposes no catalog controls or simulated completion. This recovery does not change API failure responses or provide fallback restaurant data.

Validate path IDs, supported locales, JSON bodies, and external responses. Price-check bodies reject unknown fields and client prices. Server calculations resolve published menu items, location availability, modifier membership, selection limits, and current prices. Backend authorization must scope every request to the token's restaurant.

Legal content is queried and validated on the server and rendered as escaped text, never executable HTML. Legal records, supplemental contacts, facilities, social destinations, and gallery records remain development content until their backend contracts and approved public values exist. Masked phone values are not dialable links and the placeholder email uses the reserved `.invalid` domain.

## Browser state and checkout

Zustand and localStorage are untrusted. Cart restoration validates the current record shape, option constraints, quantities, image paths, and a single location. Invalid records reset without migration. Empty server snapshots isolate customer state between requests.

Checkout sends only locale, item IDs, quantities, and option IDs for pricing. Contact fields are local form state. Optional notes are validated and retained only in session demo snapshots. Neither contact data nor notes enter pricing requests, localStorage, public caches, logs, or browser notification text. Displayed browser prices cannot authorize a charge. A checked food subtotal does not reserve stock, create an order, calculate delivery, or establish payment.

Development order history, acceptance timers, sample delivery fees, confirmation, and courier states live under `api/mock`. They are temporary and nonauthoritative. Live backend configuration disables seeded history and demo completion. There is no real order mutation to secure yet.

## Notifications and PWA

Notification permission is requested only by explicit user controls. Denied or unsupported notifications never prevent in-page interaction. Reminder preferences change no native permissions or order status. Alerts omit addresses, contact fields, and notes. Sound requires browser interaction. Browser-specific permission help uses local browser detection only.

PWA manifests contain public branding. No service worker, offline customer-data cache, background push subscription, or socket is configured.

## Before live ordering

Define guest/customer ownership and recovery, authenticate and authorize each order operation, validate input server-side, and calculate authoritative prices and delivery eligibility. Bind customer approval to the exact quote. Verify provider payment and delivery events, scope tracking to the owning customer, and make payment, preparation, and dispatch effects idempotent. Contact retention and legal policies require approval before real submissions.
