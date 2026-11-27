# Pasanauri customer frontend

Multilingual restaurant browsing, location-specific menus, product modifiers, a persistent browser cart, and checkout price checking. Georgian is the default, with English and Russian supported. The admin application is separate and no customer login is planned.

All backend access and development service fixtures live under `api/`. Set both server-only variables in [.env.example](.env.example) to connect the supplied backend. With neither set, the application uses development data. Live order submission, delivery, payment, tracking, and image resolution still need backend contracts. Checkout otherwise remains a clearly labeled local demo; contact fields are never sent. PWA installation does not provide offline ordering.

- [Architecture and directories](docs/architecture.md)
- [Customer API contracts and connection](docs/FrontendApiMap.md)
- [Product requirements](docs/productRequirements.md)
- [Current data and integration limits](docs/placeholderData.md)
- [Security boundaries](docs/security.md)
- [Remaining work](ROADMAP.md)

## Verification

Verified 2026-11-27T19:09:59+04:00, Asia/Tbilisi. Formatting, lint, type checks, unit tests, and the production build passed. The catalog fetches one batch on initial render.

The menu loads 20 items initially. Load more displays 20 item skeletons during the fetch. Category grids added by later pages start from the current document scroll position. The active category control stays inert, and the compact category picker fades clipped labels. Responsive grids render before measurements enable virtualization.

About shows breadcrumbs on the gallery image, alongside faster tooltips and matching hover effects for facility and social icons. Terms and Privacy show left-aligned breadcrumbs and more space between each title and contents list.

Required modifier groups start with their first catalog options up to the minimum selection count. Valid saved combinations take precedence, optional groups remain empty, and controls preserve selection limits.

Configurable items can appear as multiple cart lines with distinct option sets. Matching additions combine. Start a new selection is available for items already in the cart and opens a draft with every option cleared. Back to current item returns to the saved line. Cart, checkout, and order history show selected options below the item name. Checkout matches price-check responses to each exact option set.

Product dialogs show available item information and quantity controls immediately. An early Add or Update click applies once the detail read confirms the price and that the item has no modifiers. The order confirmation displays the submitted quantity. Choosing another item from the order sidebar replaces the open dialog. Backdrop clicks and Escape dismiss the newest overlay first. The shared backdrop fades in, covers the header while a sidebar is open, and is removed when the final overlay closes. Catalog skeletons appear at low opacity, brighten, and pulse gently.

OffSpace uses server-only `OFFSPACE_BACKEND_API_URL=http://localhost:5000` and `OFFSPACE_BACKEND_RESTAURANT_TOKEN`. The server adds `/v1`. Successful catalog reads use the Next.js fetch cache, keyed by URL and authorization headers. `constants/catalogCache.ts` defines 60 second menu, 5 minute location and 1 hour restaurant revalidation. Price checks remain uncached. Browsing data can be served during background revalidation and must never authorize an order or payment.

Production HTTP checks with development catalog data covered paginated menus, scoped category results, paginated searches, and About, Terms and Privacy breadcrumbs in all three locales. Interactive desktop, mobile and keyboard checks remain unverified. The browser host was unavailable.
