# Roadmap

## Current scope

Storefront and staff admin for Pasanauri, localized in Georgian, English, and Russian. The active phase is connecting OffSpace through the `api/` boundary.

## Completed frontend preparation

- Responsive App Router pages, translated UI, themes, loading/error states, and PWA presentation. Locale navigation restores the saved theme and retains it in memory when storage is unavailable.
- Integrated staff sign-in at `/admin`, protected catalog management, and role-scoped OffSpace requests. Storefront layouts own guest cart and checkout.
- Location-specific menus with dynamic backend IDs, localized text, nullable descriptions, tetri prices, and modifier groups/options.
- Typed, validated restaurant, locations, menu, and read-only cart price-check contracts.
- Server-only restaurant token transport and same-origin HTTP handlers, with development fixtures when no backend is configured.
- Seed structure aligned with restaurants, shared menus, locations, hours, and availability overrides.
- Persistent current-format browser cart with modifier identity, single-location drafts, quantity limits, and price-review behavior.
- Local checkout validation and session-only order preview. Real backend configuration disables demo history and completion.
- Feature folders organized by responsibility, obsolete compatibility/login code removed, and current-state documentation consolidated.
- Legal pages query validated localized mock document records through the server boundary. Footer destinations highlight the current page, and contents clicks preserve their selected destination during scrolling.
- About content uses a 1440px layout with linked addresses, time zone aware opening status, repeated gallery fixtures, a static Leonidze image, masked contacts, social links, and accessible facility tooltips.

## 1. Verify actual catalog integration

- [ ] Configure the backend origin and restaurant-scoped token in the deployment secret store.
- [ ] Verify real restaurant, location, menu, locale, error, and pricing responses against [the API map](docs/FrontendApiMap.md).
- [x] Require price review for changes to individual item or selected modifier prices even when the aggregate total stays the same.
- [x] Preserve upstream HTTP status codes across the customer routes. Catalog handlers validate successful responses and sanitize errors. Browser clients distinguish unavailable selections from service failures.
- [x] Align OffSpace server variables and the published menu priceMinor contract.
- [x] Fetch the first item batch and overview together, append later 20-item batches through Load more, and reuse fetched modifier details. Give Home, About, Cart, and Checkout separate loading layouts.
- [x] Render responsive catalogue columns before measurements enable virtualization. Align initial virtual rows across server and client rendering at restored scroll positions. Default required modifiers while preserving saved combinations and selection limits. Keep new combinations at a minimum quantity of one and reserve removal for saved combinations. Regression tests pass. Interactive browser verification remains pending.
- [x] Connect owner product image uploads and show category photo controls when OffSpace returns category image metadata.
- [x] Manage modifications inside each product and use the existing selection rules for required defaults, optional extras, and ingredient choices.
- [ ] Verify the deployed R2 bucket setup and agree the location gallery contract.
- [ ] Approve addresses, schedules, maps, public contact information, social links, and legal text.

## 2. Add customer order contracts

The catalog audit covers restaurant identity, location reads, menu metadata, paginated product summaries, localized product details and options, and food-only pricing. The documented Wolt Drive quote and feature-gated unpaid-order routes remain outside the storefront checkout. The backend documentation requires ordering to stay disabled until the paid-order and retention workflows are complete.

- [ ] Agree guest/customer ownership, retrieval, and recovery without adding speculative login UI.
- [ ] Define order creation, idempotency, immutable item snapshots, notes, statuses, timestamps, and authorized customer reads.
- [ ] Replace session-only demo completion with validated API submission and durable order recovery.
- [ ] Reprice and validate selections at order creation, including unavailable items and changed prices.
- [ ] Define privacy, retention, and delivery-address handling before sending customer details.

## 3. Connect review, payment, and delivery

- [x] Move BOG merchant values to each frontend deployment's server-only environment and pass them transiently through the server-side OffSpace library for a gated authentication test. Remove the backend credential store with pending migration `0013`.
- [ ] Add a secure credential supply path for callback reconciliation and refunds, with bank approval for the operating arrangement. Keep ordering disabled until the complete paid-order workflow is tested.

- [ ] Connect restaurant review decisions to the admin Orders workspace.
- [ ] Obtain a delivery quote and bind customer confirmation to the exact final amount.
- [ ] Confirm payment provider and settlement currency, verify payment events, and handle retries idempotently.
- [ ] Dispatch courier and start preparation after verified payment; expose authorized tracking.
- [ ] Replace simulated notices and arrival estimates with authenticated backend events and agree notification channels.

Approved sequence: customer submission, restaurant acceptance or decline, delivery quote, customer reconfirmation, verified payment, dispatch and preparation, then tracking. A decline ends without payment. Customer confirmation alone never establishes payment or dispatch.

## 4. Prepare launch

- [ ] Verify staging authorization, failure recovery, unavailable selections, price/quote changes, duplicate submissions, and provider callbacks.
- [ ] Exercise all locales, mobile/keyboard flows, cart restoration, order recovery, and notification permissions.
- [ ] Configure HTTPS, production secrets, monitoring, provider recovery, and approved content.
- [ ] Run formatting, lint, type checking, behavior tests, and production build. Record current verification and remaining limitations.

Offline ordering, background push, and additional account features need separate scope decisions.

See [architecture](docs/architecture.md), [requirements](docs/productRequirements.md), [security](docs/security.md), and [data limitations](docs/placeholderData.md).
