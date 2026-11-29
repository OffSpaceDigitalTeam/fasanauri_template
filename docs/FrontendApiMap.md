# Customer frontend API map

Verified against the sibling OffSpace catalog controllers and services on 2026-11-28. Staff authentication and catalog management are described in [application security](security.md#staff-access) and [architecture](architecture.md#admin-workspace).

## Request path and configuration

Browser -> same-origin `app/api` Route Handler -> `api/server` -> authenticated backend `/v1` route. Server Components call the same `api/server` operations directly. `api/client` owns browser calls; `api/adapters` owns presentation mapping. All backend-related fixtures remain under `api/mock`.

Set server-only `OFFSPACE_BACKEND_API_URL` to the backend URL without `/v1`, and `OFFSPACE_BACKEND_RESTAURANT_TOKEN` to the full backend-issued `AURANTREST.<token-uuid>.<random-secret>` token. Backend requests send `Authorization: Bearer <token>`. Never expose this token to the browser or substitute a Supabase staff token. Backend CORS is unnecessary for these server-to-server calls.

When neither variable is set, development fixtures implement the same customer contracts. When both are set, actual backend calls replace them. Partial configuration and backend failures return errors. No fixture fallback occurs in configured mode.

| Frontend HTTP route                                             | Backend route                                                           | Server helper                        |
| --------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------ |
| `GET /api/restaurant`                                           | `GET /v1/restaurant`                                                    | `api/server/getRestaurant.ts`        |
| `GET /api/locations`                                            | `GET /v1/locations`                                                     | `api/server/getLocations.ts`         |
| `GET /api/locations/:locationId/menu?locale=ka`                 | `GET /v1/locations/:locationId/menu?locale=ka`                          | `api/server/getLocationMenu.ts`      |
| `GET /api/locations/:locationId/menu/items?locale=ka&offset=20` | `GET /v1/locations/:locationId/menu/items?locale=ka&limit=20&offset=20` | `api/server/getLocationMenuItems.ts` |
| `GET /api/locations/:locationId/menu/items/:itemId?locale=ka`   | `GET /v1/locations/:locationId/menu/items/:itemId?locale=ka`            | `api/server/getLocationMenuItem.ts`  |
| `POST /api/locations/:locationId/cart/price-check`              | `POST /v1/locations/:locationId/cart/price-check`                       | `api/server/priceCheckCart.ts`       |

Backend resource IDs are UUID strings. Readable keys in seed data are not API IDs. No customer login route is needed for this restaurant-token flow.

## Read responses

| Response        | Fields                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Restaurant      | `{ id, slug, displayName }`                                                                                                           |
| Locations       | Backend page of location records containing `{ id, name, pickupAddress, latitude, longitude, deliveryRadiusMeters, timezone, hours }` |
| Hours entry     | `{ weekday, opensAt, closesAt }`, Sunday is 0, Saturday is 6                                                                          |
| Location menu   | `{ locationId, locationName, menuId, locale, defaultLocale, categories }`                                                             |
| Category        | `{ id, name, sortOrder }`                                                                                                             |
| Item page       | `{ locationId, menuId, locale, items, pagination }`                                                                                   |
| Item summary    | `{ id, categoryId, name, description, priceMinor, imageKey, imageUrl, sortOrder }`                                                    |
| Item detail     | Summary fields plus `modifierGroups`                                                                                                  |
| Modifier group  | `{ id, name, minSelections, maxSelections, sortOrder, options }`                                                                      |
| Modifier option | `{ id, name, priceDeltaTetri, sortOrder }`                                                                                            |

Locations include only active records. Coordinates are numeric **strings** from the backend; validate and convert them before map use. SQL time strings can include seconds; display hours without assuming the write API's exact `HH:mm` format. Empty hours mean closed all week; multiple intervals per weekday are supported.

The backend wraps location and item lists in `{ items, pagination: { limit, offset, hasMore } }`. The location helper returns the combined location array. The same-origin item-list handler accepts `offset` and optional `categoryId` and returns pages of 20. With `search` it reads scoped backend pages in batches of 100 and uses the same response shape, with localized name matches as `items`. Product dialogs and cart text translation reuse item-detail responses for the same branch, locale, and item.

Menu locale is optional at the backend and defaults to the assigned location locale. The frontend supplies the current `ka`, `en`, or `ru` locale. Each response contains translated strings for that locale, not translation dictionaries. Descriptions may be `null`. Categories, items, groups, and options use their published order.

The published menu omits hidden categories and unavailable items/options and applies location availability overrides. Inactive or unassigned menus are unavailable. Do not add a client-side `available` assumption to omitted records.

Prices and deltas are integer tetri. Display GEL after dividing by 100. `imageKey` is the storage key. OffSpace can send `imageUrl` as a public HTTPS URL or `null` on product summaries, product details, and categories in the menu overview. The app exposes it as `imageURL`. A missing product image shows a crossed-image icon, and a missing category image shows the shared admin grid icon.

The frontend labels attached modifier groups as Modifications. OffSpace supplies choice order and selection limits. A new customer selection starts with the first available choices up to each minimum. An included ingredient can use a required single choice such as With peppers or No peppers, both at zero extra cost. OffSpace can validate and carry the selected choice ID through pricing.

Owners can save a product with a photo through multipart `POST /api/admin`. After saving the product, the server forwards the single `file` to `POST /v1/admin/restaurants/:restaurantId/menus/:menuId/items/:itemId/image` with the staff token. OffSpace attaches the resulting `imageKey` to the item. JPEG, PNG, and WebP are supported up to 5 MiB. OffSpace needs a public R2 bucket origin to return a display URL.

## Cart price check

```json
{
  "locale": "ka",
  "items": [
    {
      "menuItemId": "<UUID from menu item.id>",
      "quantity": 1,
      "modifierOptionIds": []
    }
  ]
}
```

The body is strict. Locale is optional and limited to `ka`, `en`, `ru`. There must be 1-100 lines. Each line requires an item UUID, positive integer quantity, and an array of at most 100 unique option UUIDs. Send `[]` when no options are selected. Do not send group IDs, client prices, contact fields, or notes. Options must belong to attached groups and satisfy each minimum and maximum. The frontend caps editable quantities at 99.

Response: `{ locationId, menuId, locale, currency: "GEL", foodTotalTetri, items }`.

Each priced line: `{ menuItemId, itemName, quantity, unitPriceTetri, modifiersTotalTetri, lineTotalTetri, options }`.

Each selected option: `{ optionId, optionName, priceDeltaTetri }`.

`modifiersTotalTetri` is the per-item sum. `lineTotalTetri = quantity * (unitPriceTetri + modifiersTotalTetri)`. `foodTotalTetri` sums line totals. The frontend validates this breakdown and correlates each line with its selection. Changed prices require customer review. Errors and concurrent edits retain the draft.

This request does not reserve stock, quote delivery, create an order, or take payment. Future order creation must price and validate again.

## Error behavior

| Status | Customer handling                                                                             |
| ------ | --------------------------------------------------------------------------------------------- |
| `400`  | Invalid JSON, UUID, locale, or body. Correct the selection/request.                           |
| `404`  | Location or published menu unavailable. Use the unavailable state or choose another location. |
| `409`  | Item/modifier availability or selection conflict. Keep the cart editable and request review.  |
| `401`  | Invalid, expired, revoked, or missing restaurant token. Check server credentials.             |
| `403`  | Access denied. Customer routes never substitute a staff session.                              |
| `503`  | Configuration, invalid server-read payload, timeout, or service failure. Show retry.          |

Upstream `401`/`403` concern the website server token. Catalog handlers preserve upstream statuses and sanitize error bodies. Restaurant and price-check proxy responses redact exact credential echoes. Same-origin responses are `no-store`. Successful upstream catalog GET responses are cached server-side, with 60-second menu, 5-minute location, and 1-hour restaurant revalidation. Entries vary by URL and authorization headers. Admin catalog writes also expire the storefront menu cache. Local configuration, network, timeout, and invalid catalog payload errors return sanitized `503` responses.

## Integration limits and handoff

The backend's initial unpaid order routes are feature-gated until the full approval and payment flow is ready. Customer order submission remains disabled. Staff access and catalog editing live under `/admin`.

Before enabling live ordering, agree guest/customer ownership and recovery, order and event contracts, delivery/payment providers, and contact retention. Current order history and transitions are local development fixtures, disabled against a configured backend.

Verify the adapter against a running backend using all three locales, real UUIDs, unavailable locations/items, modifier constraints, numeric coordinate strings, SQL times, price changes, and token failures. Repository tests cover the local contracts; a live integration has not yet been verified.

## Frontend conformance review

Server Components use server helpers directly. Browser requests use same-origin handlers. Backend credentials stay server-only. Development fixtures require both catalog variables to be absent. Catalog adapters preserve dynamic IDs, localized text, integer tetri, modifiers, coordinate conversion, SQL times, and placeholder image boundaries. Live configuration disables demo order completion and seeded order history.

Browser clients retain HTTP status in typed errors. Product details distinguish unavailable products from service failures. Checkout retains selections and requests review for invalid or unavailable selections, while service or authentication failures permit retry. Individual price changes require review even when the total stays unchanged.

Legal documents and supplemental About contacts, social links, facilities, and galleries use fixtures through separate server queries. Connecting them requires backend content and media contracts. Deployed integration and browser interaction remain verification requirements.

## Running with OffSpace

Copy `.env.example` to an ignored `.env.local` and provide `OFFSPACE_BACKEND_API_URL=http://localhost:5000` plus the full issued token. Run the frontend with `npm run dev` on port 3000 alongside the backend on port 5000. Restart after changing environment values. Deploy with the Next.js server or serverless Route Handler runtime and configure both variables as server secrets. A static export or development rewrite alone cannot serve this integration. In deployment, localhost refers to the frontend host, so use the reachable backend base URL.

The backend maintainer issues tokens with `npm run token:issue -- <restaurant-uuid> "2027-01-01T00:00:00Z" "local-development"`. Tokens require an active restaurant and must be unexpired and unrevoked. The staff admin forwards Supabase staff access tokens for protected operations.
