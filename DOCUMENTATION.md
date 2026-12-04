# Pasanauri storefront and staff admin

One Next.js app serves the customer storefront and the protected staff workspace. Georgian is the default language, with English and Russian available throughout. Both areas share branding, themes, language controls, and UI components. The storefront layout owns the cart and checkout.

For local setup and the four server environment variables, see the [README](README.md#development).

- [Architecture and directories](docs/architecture.md)
- [Customer API contracts and connection](docs/FrontendApiMap.md)
- [Product requirements](docs/productRequirements.md)
- [Current data and integration limits](docs/placeholderData.md)
- [Remaining work](ROADMAP.md)

## Storefront

The menu loads 20 items initially. Load more displays 20 item skeletons during the fetch. Category grids added by later pages start from the current document scroll position. The active category control stays inert, and the compact category picker fades clipped labels. Responsive grids render before measurements enable virtualization. Storefront and staff searches keep spaces while typing and store the trimmed query in the URL. Pending storefront searches apply after an open product dialog closes.

About shows breadcrumbs on the gallery image, alongside faster tooltips and matching hover effects for facility and social icons. Gallery arrow keys switch slides immediately when reduced motion is enabled. Terms and Privacy show left-aligned breadcrumbs and more space between each title and contents list. The footer logo returns to the menu in the current language and location.

Product modifications cover choices such as portions, serving formats, extras, and ingredients. New selections start with the first available choices up to each required minimum. Optional extras start unchecked, and editing keeps the saved choices.

Menu cards, product details, and cart lines display public product photos from OffSpace when available. Products without a public URL show a crossed-image icon. Georgian GEL amounts use a decimal comma and group amounts of five or more whole digits with spaces in both server and browser renders.

Configurable items appear on separate cart lines for each option set, with an independent quantity on each line. Matching additions combine. Start a new selection opens a draft with catalog defaults and a quantity of one. Back to current item returns to the saved line. The order badge and summary count selections. Cart, checkout, and order history show selected options below the item name. A removal toast can reopen the deleted selection to add it again. Checkout matches price-check responses to each exact option set and rejects responses with missing or empty item and choice names.

View order history stays at the bottom of the orders drawer while active orders scroll. It appears when there is at least one delivered or declined order.

Product dialogs show available item information and quantity controls immediately. An early Add or Update click applies once the detail read confirms the price and that the item has no selectable modifiers. The order confirmation displays the submitted quantity. Choosing another item from the order sidebar replaces the open dialog. Backdrop clicks and Escape dismiss the newest overlay first. The shared backdrop fades in, covers the header while a sidebar is open, and is removed when the final overlay closes. Catalog skeletons appear at low opacity, brighten, and pulse gently.

## Staff admin

| Route                   | Purpose                                                                       |
| ----------------------- | ----------------------------------------------------------------------------- |
| `/admin`                | Sign-in for existing staff. Use `/en/admin` or `/ru/admin` for those locales. |
| `/admin/[company]`      | Protected workspace with the current ordering-data status.                    |
| `/admin/[company]/menu` | Catalog management for the selected location.                                 |
| `/admin/access`         | Access and service errors with retry and sign-out controls.                   |

The OffSpace TypeScript client resolves the authoritative restaurant ID and checks staff membership on the server. The branch selection supplies the assigned menu and shows location-specific availability in the catalog. Owners can create and edit products, categories, modifier groups, and options, change product visibility, and manage item modifier assignments. Owners and staff can use Available to update every location serving the item's menu.

The sign-in route and protected session check share a skeleton sized to the sign-in form. The product dialog shows the price and availability badge directly below the photo. The GEL input uses a ₾ suffix, suppresses browser history suggestions, and keeps validation errors visible when the field receives focus. The three-column category grid scrolls with the editor and uses the catalog's search field with a leading icon.

Availability changes and existing product saves appear immediately. Repeated changes to the same item replace waiting changes while the issued write finishes. The product editor keeps new drafts during a save. Product and category updates and new records with a photo share a bottom-right toast that names the record, shows a spinner while saving, and reports the result.

Owners can choose or drop a JPEG, PNG, or WebP photo up to 5 MiB and open its fullscreen preview. The app detects the format from the file bytes and sends the corresponding MIME type. When a product or category saves and its photo upload fails, the editor keeps the selected photo for retry. A compact, dismissible toast names the saved record and counts down from 20 seconds. On desktop, it shifts beside the open language drawer.

The category editor offers photo controls when OffSpace supplies category image metadata. The admin list and storefront carousel share a grid icon for categories without photos.

The admin header links back to the storefront in the current language and location. Categories collapse after selection on narrow screens and stay visible beside the products on desktop. The menu displays three cards per row from 1024 pixels and four from 1536 pixels. Loading cards use the same column widths. Categories and products share edit buttons. Theme changes crossfade the full page where the browser supports view transitions. The dialogs, category and option-group panels, and theme changes respect reduced motion.

Owners create and edit modifications inside each product dialog. For a portion or serving, add the choices and set the minimum and maximum to one. For an included ingredient such as peppers, put With peppers first and No peppers second. Both can have zero extra cost. Set the minimum to zero for optional extras. Owners can detach legacy shared modifications from a product.

Reloading the catalog picks up branch reassignments and refreshes open modifier options before editing resumes after an unconfirmed save. Admin catalog writes expire the server's storefront menu cache, so the next menu read can fetch the updated data. See [current data and integration limits](docs/placeholderData.md) for ordering, payment, delivery, and media support.

## Security

Supabase verifies the staff identity. OffSpace checks active membership for the configured restaurant and authorizes each operation. The app keeps the website token and staff token at the server boundary and serves admin data with `no-store`. Admin writes require a same-origin request and validate body size, input fields, the staff role, and the requested resource scope. Product and category saves with a photo use multipart form data. See [session handling, permissions, and deployment configuration](docs/security.md).

The restaurant's BOG environment, merchant ID, client ID, and client secret are server-only deployment settings. The owner-only authentication test forwards only the OAuth values through the OffSpace server client for one backend request. Neither the browser nor the backend database stores them. The backend's pending migration `0013` removes its former credential table. This test does not enable checkout; callback, reconciliation, booking, and refund orchestration are still required.

## Verification

Verified 2026-12-04T17:49:47+04:00, Asia/Tbilisi. Type checking, 205 frontend tests, focused lint for the new server files, and a production webpack build passed. The backend passed 44 tests, and the updated OffSpace library passed 13 tests. Repository-wide formatting and lint still fail on the pre-existing `.catalog-toast-browser-check.mjs`. The default Turbopack build could not bind a local port in this execution environment; webpack completed the production build.

Production HTTP checks against isolated Supabase and OffSpace services covered staff access, catalog scope, attachment recovery, and shared modification protection. Category editing passed with and without category image metadata. Image uploads, retry, availability at two locations, and storefront cache expiry also passed.

Headless Chrome verified per-product modifications at 390 and 1440 pixels in Georgian, English, and Russian. Checks covered product scope, creating a modification, default ingredients, unchecked extras, and changing choices by keyboard.

Production Chrome checks at those widths covered keyboard use of the footer, cart removal notifications, both search fields, product dialog history, and focused admin price errors. Cold storefront loads completed in all three languages without hydration warnings.

Other browser checks covered the sign-in skeleton, the storefront link, synchronized theme changes, photo drop and fullscreen preview, and the 20-second upload toast. Storefront checks in all three locales kept two option sets in separate cart rows and counted two selections. The admin product grid and loading cards showed three columns at 1192 pixels in all three locales. Checks covered widths from 390 to 1920 pixels and opening the third card with the keyboard.

Category photo checks at 390 and 1440 pixels covered choosing a file, retrying a failed upload, clearing a saved image, and seeing the same thumbnail or grid icon in the admin and storefront in all three locales.

Headless Chrome verified the order history footer with and without past orders at desktop and mobile widths in all three locales, including keyboard access to the history dialog.
