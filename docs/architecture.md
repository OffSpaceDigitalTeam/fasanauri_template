# Architecture

Next.js App Router, React, strict TypeScript, Tailwind, shadcn and Base UI, next-intl, Zod, React Hook Form, and Zustand.

## Directory ownership

| Directory                      | Responsibility                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| `app/[locale]`                 | Pages, layout, metadata, loading, and error boundaries                                      |
| `app/api`                      | Thin same-origin HTTP handlers for the customer backend contracts                           |
| `api/server`                   | Server-only backend requests and restaurant credentials                                     |
| `api/client`                   | Browser requests to the same-origin handlers                                                |
| `api/adapters`                 | API responses mapped to presentation data                                                   |
| `api/mock`                     | Development seed data, published catalog projection, pricing, gallery and order simulations |
| `components/features/cart`     | Cart shell, editable items, summary, and item feedback                                      |
| `components/features/orders`   | History, details, notices, and notification controls                                        |
| `components/features/menu`     | Menu composition, filters, products, details, and sharing                                   |
| `components/features/checkout` | Checkout composition and contact form, including phone controls                             |
| `components/features/places`   | Location selection and About content                                                        |
| `components/shared`            | Navigation, catalog context, media, theme, quantity, legal, and error UI                    |
| `components/ui`                | Generated shadcn primitives                                                                 |
| `hooks`, `lib`                 | Feature-grouped browser behavior, presentation utilities, and stores                        |
| `schemas`, `types`             | API contracts and feature-grouped application contracts                                     |
| `constants`                    | Shared client-safe constants through one shallow public API                                 |
| `messages`, `i18n`             | Georgian, English, Russian, and locale navigation                                           |
| `tests`                        | Behavior tests grouped by API and feature                                                   |

## Backend boundary

All backend-related work belongs under `api/`. Route Handlers delegate to `api/server`; Server Components call those same server helpers directly rather than making HTTP calls to themselves. Browser code calls `api/client`. No database driver, restaurant token, or backend URL enters presentation components.

When both backend variables are absent, server helpers return validated development fixtures. Configuring both switches those helpers to the actual backend. A partially configured or failing backend returns an error. `OFFSPACE_BACKEND_API_URL` contains the backend URL without `/v1`. The server adds the version prefix to the customer paths. Server requests use a timeout and a bearer token. Successful catalog GET responses use the Next.js fetch cache, keyed by the full URL and authorization headers. Constants in `constants/catalogCache.ts` set menu revalidation to 60 seconds, locations to 5 minutes, and restaurant identity to 1 hour. Price checks and same-origin HTTP responses use `no-store`. Next.js can serve the previous successful catalog response during background revalidation. See [the customer API map](FrontendApiMap.md).

The seed follows restaurant, menus, modifier groups, categories, items, locations, hours, and availability overrides. Public menu responses are localized and location-specific. Backend UUIDs are dynamic strings. The server follows `limit`, `offset`, and `hasMore` for locations and deduplicates the location read within a render. Menu browsing starts with 20 items and uses the same-origin route for each subsequent Load more action.

Published menu items use `priceMinor`. The adapter maps this to the existing `priceTetri` display and cart field without changing units.

`api/adapters` adds presentation fields such as `imageURL`, `locationId`, and locale. The item summary supplies `categoryId`, and `imageKey` remains the backend storage key. Location coordinates are validated strings at the API boundary and numbers in the location view model.

## Rendering and state

The locale layout starts the restaurant and location reads and provides a shared promise through catalog context. Header, page content, and cart runtime resolve behind their own Suspense boundaries. Home, About, Cart, Checkout, and legal routes supply their own loading layouts. Catalog failures remove catalog controls and preserve legal content and ordinary navigation. The storefront fetches the menu overview and first batch together. Category changes start scoped feeds. Search waits 500 ms after typing or submits on Enter and stores the query in the URL. The storefront scans scoped backend pages in batches of 100 to fill each page of name matches and identify whether more results exist. Pending pages show a disabled loading button with a spinner and product skeletons. Product counts appear once the results are complete.

Product cards preload details on pointer entry or focus. Product dialogs use the loaded menu summary or matching cart line immediately for the name, image, price, optional description, and quantity controls. An options skeleton fills the options area until the detail read completes. An early Add or Update click applies after the detail read confirms the displayed selection and price for an item without modifiers. If options appear or the price changes, the user reviews the details before confirming. The bounded in-memory cache keys completed and overlapping reads by location, locale, and item. Direct links resolve independently of scroll position and filters. Active dialogs and sidebars share a single backdrop. An outside click or Escape closes the most recently opened overlay. The header stays interactive with only the product dialog open. Product details use a bottom drawer below 768px and a centered dialog at wider widths, with reduced-motion support on both.

Product grids initially render up to 20 products in a responsive CSS grid so the correct column layout appears before hydration. Once the container is measured, TanStack Virtual takes over with measured rows, responsive columns, three overscan rows and mounted boundary and focused rows. The initial range uses a zero scroll offset for matching server and browser markup. When a grid joins the document, its scroll observer reads the live position before the virtualizer applies its initial offset. This also covers category grids introduced by pagination. The virtualizer configuration lives in `hooks/menu/useProductGridVirtualizer.ts`. Tab navigation moves sequentially through products, scrolling and mounting the next row as needed. Virtualization tuning lives in `constants/menu/virtualization.ts`.

Legal pages query localized document records through `api/server/getLegalDocument.ts`. `LegalContent` resolves the locale and loads the document, and `LegalArticle` renders the breadcrumbs, title, contents, and section bodies. Content comes from validated mock records under `api/mock/data` until a legal backend contract exists. Clicked anchors remain selected during smooth scrolling, and manual scrolling resumes section tracking. Bodies render as plain text.

About content uses a 1440px container with breadcrumbs over the upper left of the gallery. Gallery and supplemental contact queries go through `api/server`. A single gallery image renders without carousel markup or controls. Opening status uses the returned location time zone and weekly intervals, including overnight hours. Addresses link to the coordinate map. Facility and social icons share a 150 ms hover delay and visible keyboard focus.

The cart store is browser-local, with isolated empty server snapshots. Current-format records are validated on hydration without migrations or invented missing fields. Lines are identified by location, menu item, and sorted modifier option IDs. Adding an exact match increases that line's quantity. Editing targets the original option set and merges only if the destination option set already exists. For a configurable item already in the cart, Start a new selection opens a blank draft at quantity one. Back to current item reopens the saved option set for editing. Cart, checkout, and order history show selected options by group under each item name. Add feedback reports the number added. Update feedback reports the quantity change and whether options changed. One cart belongs to one location. Starting elsewhere requires explicitly clearing existing selections. Each distinct line is capped at 99 units, with up to 100 lines. Unit and line totals include modifiers in integer tetri.

Checkout and continue-shopping links retain the cart location, including when another branch is currently being browsed. Language changes look up each distinct item in its branch and locale through the shared detail cache, with up to three requests at a time. The response refreshes cart and order text while preserving saved quantities, selected modifiers, prices, totals, and notes. Superseded batches are ignored. Missing or unavailable products retain their saved text.

Checkout price-checks IDs, quantities, and options through the API and matches returned prices to the exact variant. Failed checks preserve the draft. Changes to any base or selected modifier price update the draft and require review and resubmission, including changes that offset each other. Changes during a request cannot overwrite newer selections. Contact fields remain local. Demo completion and order transitions live under `api/mock/orders`. Live backend configuration disables seeded order history and simulated completion. OffSpace documents feature-gated unpaid order routes and a Wolt Drive quote contract. These routes are outside the current checkout while paid-order approval, payment verification, courier booking, and order recovery remain incomplete.

## Presentation

All UI copy uses next-intl. Georgian uses Noto Sans Georgian. English and Russian use Inter. `app/globals.css` owns Tailwind setup, shared tokens, base styles, and stylesheet imports. Use Tailwind utilities in components for local styling. Feature styles that depend on shared selectors or keyframes live in `app/styles/`. Layouts remain responsive and keyboard-operable.

Locale detection runs in the request proxy before rendering. Storefront URLs use a locale prefix in all three languages, including `/ka`. An explicit supported locale in the URL takes priority, followed by the saved locale cookie, then the browser Accept-Language preferences. Regional language variants match Georgian, English, or Russian. Unmatched or absent preferences fall back to Georgian. Initial detection preserves the requested path and query parameters without a client language redirect.

Localized manifests and shared icons configure PWA installation. Theme state controls site and installed-window colors. The theme provider reapplies the saved appearance before paint on locale changes, including when the locale layout replaces document attributes. If browser storage is unavailable, it retains the current in-memory theme. There is no service worker, offline ordering, or background push. Optional foreground notifications and sound are browser-local presentation behavior, with explicit notification permission controls.

See [security](security.md), [product requirements](productRequirements.md), and [current data limits](placeholderData.md).
