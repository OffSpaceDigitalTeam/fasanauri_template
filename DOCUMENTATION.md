# Pasanauri storefront and staff admin

One Next.js app serves the customer storefront and the protected staff workspace. Georgian is the default language, with English and Russian available throughout. Both areas share branding, themes, language controls, and UI components. The storefront layout owns the cart and checkout.

For local setup and the four server environment variables, see the [README](README.md#development).

- [Architecture and directories](docs/architecture.md)
- [Customer API contracts and connection](docs/FrontendApiMap.md)
- [Product requirements](docs/productRequirements.md)
- [Current data and integration limits](docs/placeholderData.md)
- [Remaining work](ROADMAP.md)

## Storefront

The menu loads 20 items initially. Load more displays 20 item skeletons during the fetch. Category grids added by later pages start from the current document scroll position. The active category control stays inert, and the compact category picker fades clipped labels. Responsive grids render before measurements enable virtualization.

About shows breadcrumbs on the gallery image, alongside faster tooltips and matching hover effects for facility and social icons. Terms and Privacy show left-aligned breadcrumbs and more space between each title and contents list.

Required modifier groups start with their first catalog options up to the minimum selection count. Valid saved combinations take precedence, optional groups remain empty, and controls preserve selection limits.

Menu cards, product details, and cart lines display public product photos from OffSpace when available. Products without a public URL show a crossed-image icon.

Configurable items appear on separate cart lines for each option set, with an independent quantity on each line. Matching additions combine. Start a new selection opens a draft with every option cleared and a quantity of one. Back to current item returns to the saved line. The order badge and summary count selections. Cart, checkout, and order history show selected options below the item name. Checkout matches price-check responses to each exact option set.

View order history stays at the bottom of the orders drawer while active orders scroll. It appears when there is at least one delivered or declined order.

Product dialogs show available item information and quantity controls immediately. An early Add or Update click applies once the detail read confirms the price and that the item has no modifiers. The order confirmation displays the submitted quantity. Choosing another item from the order sidebar replaces the open dialog. Backdrop clicks and Escape dismiss the newest overlay first. The shared backdrop fades in, covers the header while a sidebar is open, and is removed when the final overlay closes. Catalog skeletons appear at low opacity, brighten, and pulse gently.

## Staff admin

| Route                   | Purpose                                                                       |
| ----------------------- | ----------------------------------------------------------------------------- |
| `/admin`                | Sign-in for existing staff. Use `/en/admin` or `/ru/admin` for those locales. |
| `/admin/[company]`      | Protected workspace with the current ordering-data status.                    |
| `/admin/[company]/menu` | Catalog management for the selected location.                                 |
| `/admin/access`         | Access and service errors with retry and sign-out controls.                   |

The OffSpace TypeScript client resolves the authoritative restaurant ID and checks staff membership on the server. The branch selection supplies the assigned menu and shows location-specific availability in the catalog. Owners can create and edit products, categories, modifier groups, and options, change product visibility, and manage item modifier assignments. Owners and staff can use Available to update every location serving the item's menu.

The sign-in route and protected session check share a skeleton sized to the sign-in form. The product dialog shows the price and availability badge directly below the photo. The GEL input uses a ₾ suffix, suppresses browser history suggestions, and shows errors after blur. The three-column category grid scrolls with the editor and uses the catalog's search field with a leading icon. Opening Manage option groups scrolls the dialog to the end of the expanded section.

Availability changes and existing product saves appear immediately. Repeated changes to the same item replace waiting changes while the issued write finishes. The product editor keeps new drafts during a save. Product and category updates and new records with a photo share a bottom-right toast that names the record, shows a spinner while saving, and reports the result.

Owners can choose or drop a JPEG, PNG, or WebP photo up to 5 MiB and open its fullscreen preview. The app detects the format from the file bytes and sends the corresponding MIME type. When a product or category saves and its photo upload fails, the editor keeps the selected photo for retry. A compact, dismissible toast names the saved record and counts down from 20 seconds. On desktop, it shifts beside the open language drawer.

The same controls upload, replace, and clear category photos. The admin list and storefront carousel show the same saved image across locales and share a grid icon for categories without photos.

The admin header links back to the storefront in the current language and location. Categories collapse after selection on narrow screens and stay visible beside the products on desktop. The menu displays three cards per row from 1024 pixels and four from 1536 pixels. Loading cards use the same column widths. Categories and products share edit buttons. Theme changes crossfade the full page where the browser supports view transitions. The dialogs, category and option-group panels, and theme changes respect reduced motion.

Reloading the catalog picks up branch reassignments and refreshes open modifier options before editing resumes after an unconfirmed save. Admin catalog writes expire the server's storefront menu cache, so the next menu read can fetch the updated data. See [current data and integration limits](docs/placeholderData.md) for ordering, payment, delivery, and media support.

## Security

Supabase verifies the staff identity. OffSpace checks active membership for the configured restaurant and authorizes each operation. The app keeps the website token and staff token at the server boundary and serves admin data with `no-store`. Admin writes require a same-origin request and validate body size, input fields, the staff role, and the requested resource scope. Product and category saves with a photo use multipart form data. See [session handling, permissions, and deployment configuration](docs/security.md).

## Verification

Verified 2026-11-28T23:44:54+04:00, Asia/Tbilisi. Formatting, lint, type checks, 201 unit tests, and the production build passed. The test runner used a process-local workaround for a Windows user-information error.

Production HTTP checks against isolated Supabase and OffSpace services covered staff sign-in, refresh, sign-out, access recovery, restaurant scope, and cart visibility in Georgian, English, and Russian. Catalog checks covered availability at two locations, recovery after a partial write, nullable image URLs, image upload and retry, and storefront cache expiry. Cloudflare R2 accepted a read-only request to the configured restaurant bucket after the local OffSpace restart.

OffSpace's 49 API tests passed. The configured database has the category image migration, and live menu reads returned the new category image field in all three locales. Category image writes were verified against isolated services.

Headless Chrome verified the product modal at 390 and 1440 pixels in all three locales. Checks covered the price and availability row, autocomplete settings, the upload hint, category search, keyboard selection, and scrolling through the full category grid. Opening Manage option groups scrolled to the end of the section. Delayed fixture responses verified that rapid availability reversals and repeat saves persist the latest value. The compact save toast updated in place on success and showed save conflicts and the short photo upload message in red.

Other browser checks covered the sign-in skeleton, the storefront link, synchronized theme changes, photo drop and fullscreen preview, and the 20-second upload toast. Storefront checks in all three locales kept two option sets in separate cart rows and counted two selections. The admin product grid and loading cards showed three columns at 1192 pixels in all three locales. Checks covered widths from 390 to 1920 pixels and opening the third card with the keyboard.

Category photo checks at 390 and 1440 pixels covered choosing a file, retrying a failed upload, clearing a saved image, and seeing the same thumbnail or grid icon in the admin and storefront in all three locales.

Headless Chrome verified the order history footer with and without past orders at desktop and mobile widths in all three locales, including keyboard access to the history dialog.
