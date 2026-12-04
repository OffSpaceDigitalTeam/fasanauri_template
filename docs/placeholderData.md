# Current data and integration limits

## Development data

`api/mock/data/restaurant.json` contains the development restaurant seed. Its structure follows the supplied future seed: restaurant, menus, modifier groups and options, visible categories and items, translated names and nullable descriptions, prices in tetri, location menu assignments, hours, and availability overrides. Stable development UUIDs map readable keys to public API identities.

The five sample locations share a menu. Location overrides remove unavailable items from published responses. Public responses contain the requested locale, numeric coordinate strings, menu IDs, item IDs, modifier groups, and option IDs. They do not expose seed keys, staff identities, database credentials, hidden records, or Wolt venue configuration.

`api/mock/catalog` projects published menu responses; `api/mock/cart` validates and calculates food pricing from them. There are no artificial delays, fixed universal item prices, hardcoded branch enums, or legacy cart migrations.

## Backend connection

Set `OFFSPACE_BACKEND_API_URL` to the backend URL without `/v1` and `OFFSPACE_BACKEND_RESTAURANT_TOKEN` to its restaurant-scoped token. Both are server-only; see `.env.example`. `api/server/backendRequest.ts` then uses the actual backend for restaurant, locations, localized menu, and food price checks. Missing partial configuration or a failing backend never falls back to fixtures.

Production HTTP checks verified public catalog reads with the configured local OffSpace backend in all three languages. Staff sign-in and catalog changes were verified against isolated services. See [the customer API contracts](FrontendApiMap.md) and [application verification](../DOCUMENTATION.md#verification).

## Media and public content

OffSpace can supply a public HTTPS `imageUrl` when the R2 bucket is configured for public access. The app exposes it as `imageURL`. Products without a public URL show a crossed-image icon. Categories without a public URL share the admin grid icon. The category editor offers photo uploads and removal only when the menu response includes category image metadata. It can still create and edit categories with older OffSpace responses. Location galleries use placeholders.

The OffSpace runtime reads `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, and `R2_SECRET_ACCESS_KEY`. The account ID must be 32 hexadecimal characters. Locally, `npm run api:start` loads the backend project's `.env` at startup. Docker Compose uses `docker/.env`. Missing settings or a malformed account ID produce `imageStorageUnconfigured` in the admin response's `imageUploadFailure.code`. The toast shows a short retry message.

Pickup addresses contain sample street names with masked building numbers. Coordinates and hours are samples, and address links open maps using the returned sample coordinates. Opening status uses each returned time zone and hours, including multiple intervals and overnight schedules.

The API does not supply phone numbers, email, social links, facilities, or gallery records. Supplemental content is queried through separate server helpers rather than added to the location contract. `api/mock/data/placeDetails.json` supplies masked phone numbers, `placeholder@example.invalid`, generic Facebook and Instagram destinations, and sample Wi-Fi, parking, outdoor seating, and accessibility features. These are not verified restaurant contacts or facilities. Galleries repeat the shared image four times except Leonidze, which has one static image without carousel behavior or controls.

`api/mock/data/legalDocuments.json` contains separate terms and privacy records for Georgian, English, and Russian. `api/server/getLegalDocument.ts` simulates a database query per request and validates titles, ordered section IDs, headings, and paragraphs. Legal bodies remain sample text awaiting approval. The legal and supplemental content helpers remain fixture backed even when the catalog backend is configured because no corresponding backend routes exist yet.

## Cart and order preview

Current cart selections persist locally; invalid data resets. The browser estimates prices with selected modifiers. Checkout uses a read-only API price check before demo completion, preserves selections on failure, and requires resubmission after price changes. No contact fields are transmitted.

`api/mock/orders` owns session-only sample history, local checkout snapshots, timed acceptance, sample delivery fees, and confirmation. Notes are memory-only. Sample records regenerate on reload and do not demonstrate actual payment, courier dispatch, or tracking. They are disabled when the real backend is configured. No order HTTP contract is invented.

## Still unavailable

The backend's initial unpaid order routes are gated pending completion of customer approval and payment. Live order submission stays disabled. Guest ownership and recovery, courier booking and tracking, and background notifications remain open integration work. The admin workspace reads and writes the configured OffSpace catalog using the verified staff session. Admin Orders reports the current ordering-data status.

BOG credentials are configured only in the frontend server environment. An owner can trigger a gated server-side authentication test through the OffSpace library; it proves OAuth access only and does not store credentials or enable payment. The backend still lacks checkout, callback receipt processing, reconciliation, courier booking, and refund orchestration. Migration `0013` in the backend removes its former credential table and has not been applied here.
