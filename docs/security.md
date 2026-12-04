# Security boundaries

The storefront supports guest browsing. Existing staff sign in at `/admin` using Supabase email and password. OffSpace verifies active membership in the configured restaurant.

## Backend access

Keep `OFFSPACE_BACKEND_API_URL`, `OFFSPACE_BACKEND_RESTAURANT_TOKEN`, `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY` in the server runtime. Use an ignored `.env.local` for development and the deployment's secret configuration in production. Keep credentials out of `NEXT_PUBLIC_*`, browser props, logs, and response bodies. The frontend uses the Supabase project's publishable key, and database and Supabase administrative credentials belong to the backend. See [.env.example](../.env.example).

Each restaurant frontend deployment owns `BOG_ENVIRONMENT`, `BOG_MERCHANT_ID`, `BOG_CLIENT_ID`, and `BOG_CLIENT_SECRET` in that same server-only secret store. The owner-only same-origin `/api/admin/bog/verify-authentication` route reads them at request time, confirms staff identity and owner membership, and uses the server-side API client to forward only the OAuth values to the backend. Its response contains only the authentication result. The backend neither stores these values nor returns them. Use HTTPS between the website server and backend outside local development. Bank approval for this transient transfer remains required before live use.

The browser calls same-origin `/api` handlers. The Next.js server sends the restaurant website token to OffSpace for public catalog data, food price checks, and restaurant identity. Protected OffSpace calls use the signed-in staff user's Supabase access token. The staff client accepts HTTPS service origins and permits HTTP on loopback for local development. Deploy the storefront and admin over HTTPS and preserve the public origin through the reverse proxy for same-origin write checks.

## Staff access

### Sign-in and session handling

The sign-in server action validates the email and password and calls the configured Supabase Auth project. It opens the staff workspace after OffSpace confirms active membership for the restaurant resolved from the website token. Account provisioning and recovery stay with Supabase administration.

Supabase session cookies use `HttpOnly` and `SameSite=Lax`. Production cookies also use `Secure`. The admin proxy refreshes sessions on admin page requests. Protected renders and admin API requests verify the current Supabase user and active OffSpace membership independently of the proxy. Sign-out requests revocation for the current session and clears the browser's staff cookies independently of the Auth response.

### Roles and resource scope

| Operation                                                                  | Allowed roles   |
| -------------------------------------------------------------------------- | --------------- |
| Read the restaurant's catalog, including hidden products and modifier data | Owner and staff |
| Set item availability for locations on the item's menu                     | Owner and staff |
| Create or edit categories, items, modifier groups, and options             | Owner           |
| Change product visibility or set the modifier groups attached to an item   | Owner           |
| Upload, replace, or remove a product image                                 | Owner           |

The server derives the restaurant and role from OffSpace. Route and query IDs select records within that scope. Each write checks the targeted menu, item, category, modifier group or option, and location assignment as applicable. An all-location availability change derives every destination from the restaurant's current menu assignments. The backend checks membership and the assigned menu for each write.

Product-scoped modification edits verify that the target group belongs to the item and reject changes when that group is attached to other items. Removing a modification replaces the selected item's attachments with the remaining IDs. A newly created group starts unattached until its scoped item write succeeds.

### Admin requests and responses

- `GET /api/admin` authenticates the staff user and validates the requested UUIDs, paging, and supported locale for search. `POST /api/admin` also requires an exact same-origin `Origin` header and rejects cross-site requests. It accepts JSON commands up to 64 KiB. For owner product or category saves with an image, it accepts bounded multipart data with the validated command and one JPEG, PNG, or WebP file up to 5 MiB. OffSpace validates the file signature and the scoped record before writing to the restaurant's R2 bucket.
- Admin pages, API responses, and upstream requests use `no-store`. The API varies responses by cookie. Private catalog data stays in the current workspace's in-memory store and clears on loss of access.
- The server validates upstream response shapes, rejects redirects, and sets request timeouts. Admin API failures return application error codes and structured field validation issues.
- The frontend and route handler check the image signature and use its detected type for the multipart upload. When a product save succeeds and the photo upload fails, the response includes the saved item ID and an allowlisted reason when OffSpace supplies a recognized storage or file error.
- Admin paths deny framing, restrict document base URLs and embedded objects, prevent MIME sniffing, and limit referrer information to same-origin requests. Admin paths also disable camera, microphone, and geolocation access. Admin pages request exclusion from search indexing.

## Storefront catalog

Leaving both OffSpace variables unset selects development fixtures. Partial configuration and upstream failures return errors. The server validates catalog responses, rejects redirects, and applies request timeouts. Restaurant identity and cart price-check proxy responses redact exact website-token echoes.

The server caches public catalog reads by URL and authorization headers. Menus revalidate after 60 seconds, locations after five minutes, and restaurant identity after one hour. Admin catalog writes expire cached menu reads. The browser keeps a bounded in-memory cache of public item details by location, locale, and item. Cached prices and availability are browsing estimates. Food price-check requests use `no-store`.

Public product and category images use validated HTTPS URLs from OffSpace. The browser loads them directly without referrer information. R2 credentials and bucket configuration stay on the backend.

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
