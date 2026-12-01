# Product requirements

## Scope and routes

A Georgian restaurant storefront with a staff admin panel and Georgian, English, and Russian interfaces.

| Route                                  | Behavior                                                                                                         |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `/[locale]`                            | Location-specific menu, category and search filters, product dialogs                                             |
| `/[locale]/about`                      | Selected location, live opening status, weekly hours, linked address, gallery, contacts, socials, and facilities |
| `/[locale]/cart`                       | Editable browser selections, quantities, modifiers, and estimated food total                                     |
| `/[locale]/checkout`                   | Contact validation, food price check, and explicitly labeled demo completion                                     |
| `/[locale]/terms`, `/[locale]/privacy` | Server queried localized legal records awaiting approved content                                                 |

Unknown routes, including the removed login route, use the localized not-found state.

Staff sign in at `/admin` in Georgian, `/en/admin` in English, and `/ru/admin` in Russian. The verified restaurant workspace provides Orders and Menu pages. Admin pages use storefront branding and design components with staff navigation and controls.

- Place a storefront link immediately after Sign out. Preserve the selected language and location when returning to the storefront.
- Keep the admin category list visible beside the product grid on desktop. Fit three product cards per row from 1024 pixels and four from 1536 pixels, with matching loading cards. Above the grid on narrower screens, let staff toggle the category list and close it after selection. Animate the category panel while respecting reduced motion.
- Show the price and availability badge directly below the photo in preview and edit mode. Keep the price input labeled for assistive technology and turn off remembered form suggestions. Put the category grid in the editor's main scroll area. Use three columns and match the catalog search field.
- Manage modifications in the product dialog. Show only the product's modifications and let owners create, update, and remove them from that product. Allow viewing and detaching existing shared modifications without editing other products' choices.
- Use an Available switch that covers every location serving the item's menu. Preview availability and existing product saves immediately, allow another change while a save is pending, and send the latest queued change after any issued write finishes.
- On Save changes in the product editor, show a compact bottom-right toast with a spinner. Update the same toast to show success or a red error when the latest save finishes.
- Let owners choose or drop a JPEG, PNG, or WebP photo up to 5 MiB, open its full-size preview, replace it, or remove it. Show the upload hint as plain text. If the product saves and its photo upload fails, show a short retry message for up to 20 seconds and keep the selected photo in the editor.
- Give the category editor the same photo controls when the backend exposes category image metadata. Publish available category photos across the menu's locations and locales.

On an initial visit without a locale prefix or saved language choice, select the browser preferred supported language from Accept-Language, including regional variants. Fall back to Georgian when no supported language matches. Preserve explicit localized links and saved language selections over automatic detection, along with the requested path and query parameters.

## Information pages

- Highlight the current footer destination with a visible active style and `aria-current` in every locale, preserving the selected location.
- Show left-aligned breadcrumbs on About, Terms of Service, and Privacy Policy. Place the About breadcrumbs on the gallery image and keep space between the legal title and the contents list.
- Fetch legal titles, ordered sections, and paragraph bodies through the server data boundary. Until a content API exists, use validated localized mock database records. Generate the contents list from those same sections.
- Keep a clicked contents destination highlighted throughout smooth scrolling. Resume section tracking when users scroll manually, including wheel, touch, keyboard, and scrollbar interaction. Honor reduced motion and section links.
- Use a 1440px maximum width for About content, captions, and gallery controls. Reuse the location placeholder in four gallery slides for development locations except Leonidze, which has one static image with no carousel behavior or controls.
- Show Open now or Closed from the location time zone and weekly hours, supporting missing days, multiple intervals, and overnight schedules. Show the pickup address as a map link with a location icon.
- Show masked development phone numbers, a placeholder email address, social links, and facilities. Social and facility icons use matching hover effects, short tooltip delays, and keyboard focus.

## Menu and locations

- Load restaurant identity and active locations from the API boundary. Use returned location names, coordinates, time zone, pickup address, and weekly hours. A missing weekday is closed; multiple daily intervals display together.
- Show the location picker when multiple active locations are available.
- Render the published menu for the chosen location and locale. Resolve an absent or unavailable location selection to the first active location. Resolve the matching menu when changing location or language, with a separate cache entry for each location and locale and 60 second background revalidation.
- Keep location, category, search, product, and selected modifier options in URL state. Show 20 items initially and offer Load more at the end when another page exists. While fetching, dim the button and show a spinner, loading label, and skeletons for a full page. Preserve scroll position as products arrive. Apply pagination to category and name search results and offer retry after a failed read.
- Allow the category picker to collapse into one row with search on the left and scrollable category titles on the right. Show the full search field on desktop and a search icon that opens the field on mobile. Inset the scrolling area and fade clipped titles at the edges. Keep the current categories in view as the layout switches and disable the active category button.
- Render backend category order, names, item prices, nullable descriptions, and product modifications. Portion sizes, glass or bottle, extras, and ingredient choices come from that product's catalog attachments.
- Show whether a modification is required or optional, along with its selection limits and prices. Preserve valid saved combinations. Start new selections with the first available choices up to each minimum and leave optional extras unchecked. Prevent selections outside the supported limits. The server validates them again during pricing.
- Display public product and category photos returned by OffSpace. Show a crossed-image icon for products without a photo and the shared admin grid icon for categories without a photo, including All dishes. Location imagery uses shared placeholders. Sharing remains behind its existing feature flag.

## Cart and checkout

- Persist only validated current-format cart records. Restore an empty draft when storage is malformed or unavailable. Do not add compatibility migrations for unreleased development formats.
- Identify lines by location, item, and selected option IDs regardless of option order. Different combinations stay independently editable. Quantities range from 1 to 99, with at most 100 lines.
- Keep one location per draft. Explain a conflicting location in product details and offer an explicit clear action before starting there.
- Preserve that location in checkout and continue-shopping links. Refresh saved item and modifier text when switching languages without changing quoted prices, quantities or selections.
- Open product details for the current location and locale from the menu, a cart line, or a direct product link. Show available item information and quantity controls immediately and reuse cached details. Verify an early order click against the complete item. Leave the header accessible with the product dialog open. Share one page backdrop across dialogs and sidebars, with reduced-motion support.
- Keep the order sidebar open while viewing or switching items from it. Backdrop clicks and Escape dismiss the most recently opened overlay first.
- Show responsive catalogue columns from the first render, then virtualize main-page product rows on document scroll with preserved category headings and sequential keyboard access. Product card names use 18px text.
- Opening a configurable product from the menu starts a new selection. Adding the same item and option set increases that line's quantity. Different option sets remain separate. Opening a cart line edits that line and keeps its quantity while changing options. Saving a changed option set replaces the original selection and combines it with an exact match if present. Zero removes the original line. Sidebar removals retain confirmation.
- Allow customers to start a new selection with catalog defaults for a configurable item already in their cart and return to the saved line. Show selected choices under the item name and report quantities added or changed. Include selected modifications in item totals. Label delivery as additional and pending. Browser totals are estimates, never payment authorization.
- Validate name, country-aware phone, address, and optional notes up to 500 characters. Show field errors inline.
- Before completion, price-check the cart through the API using only item IDs, quantities, option IDs, and locale. Preserve the draft on failure. Require review after any base or selected modifier price change, even when the subtotal is unchanged. Preserve newer edits if a pricing request finishes after the draft changes.
- Without backend configuration, demo completion creates a session-only snapshot and clears the draft. Contact data is never sent. Notes stay in session memory. With backend configuration, checkout uses food price checking. The initial unpaid-order endpoints are feature-gated until the complete delivery, approval, and payment flow is ready.

## Order preview

Development mode retains sample pending, confirmation-required, confirmed, courier, declined, and delivered states. These are UI fixtures, not backend order contracts. New demo submissions start pending without a delivery quote. Simulated acceptance adds a sample fee and arrival estimate; customer confirmation never implies payment or dispatch.

The drawer separates editable selections from submitted snapshots. Active orders are grouped by on-the-way, confirmation-required, and pending states, newest first in each group. When there are delivered or declined orders, View order history stays at the bottom of the drawer while active orders scroll. It opens a dialog with those past orders, newest first. Search matches order numbers, item names, and statuses. Details show items, modifiers, food total, delivery, note, and any decline reason. Declined orders retain the food breakdown but do not show a payable delivery total.

Floating notices prioritize courier deliveries and the highest-priority waiting state. They collapse, adapt to open sidebars, and use a carousel when needed. Mobile drawers hide the dock. In-page status remains usable without native notification permission. Sound and optional browser notifications contain no private checkout content. No background push or real-time event source is connected.

## Accessibility and appearance

Support all three locales, mobile layouts, keyboard operation, visible focus, accessible labels, reduced motion, and persisted light/dark themes. Changing language preserves the selected theme. Keep established branding, shared radii and palette tokens, sticky menu controls, and responsive product/cart layouts. Product details use a bottom drawer below 768px and a centered dialog at wider widths.

PWA installation uses localized manifests, one application scope, shared installation icons, and theme-aware window colors. Installed presentation depends on the browser and does not enable offline orders.

## Future live order sequence

Customer submission, restaurant acceptance or decline, delivery quote and final total, customer reconfirmation, verified payment, courier dispatch and preparation, then tracking. This sequence requires new backend contracts. Staff UI is outside this repository.
