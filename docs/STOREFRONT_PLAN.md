# Monkedition storefront redesign

**Status:** All ten steps built (Phase 0 preview at `/__ui` in dev) · **Date:** 2026-11-26 · **Projects:** monkedition-fe, monkedition-be (small change in Phase 0)

## 1. Goal

Give the customer-facing shop a distinct, editorial streetwear identity, one
page at a time. Every page is restyled on top of one shared foundation
(Phase 0), so later pages are mostly assembly.

References and what each one contributes:

| Role | Reference | Taken from it |
|---|---|---|
| **Structure and type** | serotoninn.com | Heavy condensed capitals for headings, small monospace caps for every UI label, `[ BRACKET ]` buttons, numbered section labels ("01. JUST DROPPED"), torn-paper edges, text-only header with counts (`BAG.0`), split-screen menu |
| **Playfulness and motion** | vs-goods.store | Candy-coloured pill tags, the two-row pill marquee, line-by-line headline reveals, custom easing, playful copy |
| **Accent** | kivoagentic.ai | One strong orange, `#FE4F02`, used only for actions and highlights |

All three share a warm off-white base, so that is the canvas.

## 2. Decisions

| Topic | Decision |
|---|---|
| Direction | Serotoninn-led structure, VS/Goods playfulness, Kivo orange |
| Heading font | **Anton** (self-hosted via `@fontsource/anton`) |
| UI / label font | **JetBrains Mono** (already installed) |
| Body font | **Schibsted Grotesk** (already installed), paragraphs only |
| Accent | **Sand** `#C8B48A` for backgrounds (buttons, pills, tags, progress) and words over photos, with black text on it (9.4:1). Text, borders and icons on white in light mode use a darker sand-brown `#7A6338` (5.7:1); dark mode uses sand throughout (9.8:1 on black). The footer, whose background is the opposite of the page, swaps the two (`.inverse-surface`). Earlier tries: Kivo orange `#FE4F02` (still used by the dashboard and Studio), electric blue, acid lime, terracotta |
| Colours | **Three only: black, beige and sand.** Light mode is black on beige `#F4EEE3` with warm hairlines; dark mode is beige on espresso `#1A1612` with warm greys. Greys are tints of black/white. Tags and pills use sand, black, or white with a black border |
| Theme | **Light and dark**, switched by a sun/moon toggle (header, drawer, footer) with the same circular reveal as Monk Studio; remembered per browser, light by default. Colours are CSS variables, so dark mode swaps black and white everywhere; the dashboard and Studio are locked to their own palette |
| Corners | **Square** for everything structural (photos, layout, buttons). **Pills** only for tags and marquee chips |
| Icons | `lucide-react` line icons in the header (theme, search, favourites, account); BAG (n) stays as text |
| Motion | **framer-motion** (already installed). No GSAP. Lenis smooth scroll only if the site feels flat without it |
| Accessibility | Monospace labels ≥ 12px with strong contrast; every marquee pauses on hover and stops under `prefers-reduced-motion` |

### Product tags: computed, not hand-entered

The backend adds one `badge` to each product card, picked in this order
(first match wins):

| Badge | Rule | Colour |
|---|---|---|
| `SOLD OUT` | no stock | ink |
| `STAFF PICK` | product `tags` contains `staff-pick` (the existing tags list; no new field) | pink |
| `NEW` | created in the last 30 days | green |
| `SALE -20%` | has a discount | orange |
| `TOP RATED` | rating ≥ 4 with at least 3 reviews | blue |
| `LOW STOCK` | 10 or fewer left | orange outline |

Staff only ever do one thing by hand: add the `staff-pick` tag.

### Product images

- Studio renders models on a **grey studio backdrop**, not white cut-outs. So
  the product card does not use white: its image tile uses a matching neutral
  (`--photo`, close to the render backdrop) so every photo blends into the
  tile and the grid reads as one shoot.
- **Hover swap:** the backend adds `hoverImage` (the first gallery image) to
  each card. When there is one, it fades in on hover; when there isn't, the
  photo zooms slightly instead.

## 3. Works on every screen

Every page is designed **phone first**, then widened. A page is not done until
it passes the checklist in §3.4 on every width in §3.1. Most shoppers will be on
a phone, so the phone layout is the main design, not a squeezed desktop.

### 3.1 Screens we design and test for

| Width | Device | Tailwind |
|---|---|---|
| 360 px | small Android | base |
| 390–430 px | iPhone | base |
| 640 px | large phone, landscape | `sm` |
| 768 px | tablet, portrait | `md` |
| 1024 px | tablet landscape, small laptop | `lg` |
| 1280 px | laptop | `xl` |
| 1536 px and up | large desktop | `2xl` (content stops widening at ~1600 px; backgrounds still go full width) |

### 3.2 Rules for every page

- **No sideways scrolling** of the page at any width. The only horizontal
  movement is intended rows (marquees, swipeable rows), and those clip inside
  their own box.
- **Fluid sizes.** Headings, section spacing and side gutters scale smoothly
  with `clamp()` instead of jumping at breakpoints. Gutters run from 16 px on
  phones to 40 px on desktop. Anton display text never pushes past the screen
  edge: it is sized to fit the width.
- **Touch first.** Everything tappable is at least 44 × 44 px, including mono
  text links (the hit area grows with padding; the text stays small).
- **Nothing depends on hover.** Every hover effect has a phone equivalent:
  - hover image swap → swipe between photos on the card;
  - `[ + ]` quick-add → always visible on phones, as a small button;
  - dropdown menus → tap to open.
- **Thumb reach.** The important action on each phone screen sits at the bottom
  where a thumb reaches it: a sticky `[ ADD TO BAG ]` on the product page, a
  sticky `[ CHECKOUT ]` in the bag, sticky `FILTER + / SORT +` on the shop.
- **Panels become sheets.** Menus, filters, the bag and search are full-screen
  or bottom sheets on phones and side panels on desktop, closable by swipe,
  the close button or the Back gesture.
- **iPhone edges.** Sticky bars respect the notch and home-bar safe areas
  (`env(safe-area-inset-*)`), and the page height uses `dvh` so the browser bar
  doesn't hide content.
- **Forms.** Inputs are 16 px or larger (no iOS zoom on focus) and use the right
  keyboard (`inputmode`, `autocomplete` for name, phone, address and PIN code).
- **Fast on mobile data.** Images come in the size the screen needs
  (`srcset`/`sizes`, Cloudinary width and `f_auto,q_auto`), load lazily below the
  fold, and keep their space reserved so the page doesn't jump. Fonts are
  self-hosted with `font-display: swap`.
- **Motion.** Lighter on phones (shorter, fewer parallax layers), and off for
  anyone with reduced motion enabled.
- **Rotation.** Landscape phones and tablets get a sensible layout, not a
  stretched portrait one.

### 3.3 How each page adapts

| Page | Phone | Tablet | Desktop |
|---|---|---|---|
| Header | Slim top row (wordmark · theme · favourites) and a **bottom navigation bar**: HOME · SHOP · SEARCH · BAG (count) · MENU, current page marked | Same as phone | One row on top: wordmark · links · icons · `BAG (n)`; no bottom bar |
| Menu | Full-width drawer | 26rem drawer from the right | Not needed: links are in the header; account via the icon |
| Home hero | Torn split runs **horizontally** (colour on top, greyscale below), headline stacked | Vertical split, smaller type | Vertical split, full-size type |
| Pill marquee | One row, smaller pills | Two rows | Two rows |
| Product grid | 2 columns | 3 columns | 4 columns (choice of 3 or 4) |
| Product card | Swipe between photos, tag + ♡ always shown | Hover where there is a mouse, swipe on touch | Hover swap, `[ + ]` on hover |
| Shop filters | Bottom sheet; sticky `FILTER + / SORT +` bar | Side panel | Slide-out panel; category pills in a row |
| Product page | Full-width swipe gallery with a counter (`2 / 6`), details below, sticky `[ ADD TO BAG ]` | Gallery and details side by side | Stacked photos left, sticky details panel right |
| Bag | Full-screen sheet, sticky `[ CHECKOUT ]` | Side drawer | Side drawer |
| Checkout | One column: steps, summary folded into a `ORDER SUMMARY +` bar | Two columns | Two columns, summary sticky |
| Footer | Stacked: subscribe, links in 2 columns, wordmark scaled to width | Links in 3 columns | Full layout |

The phone `BottomNavbar` (half commented out, the rest still live in `App.jsx`) is
removed. The one-row phone header plus the sticky action bars replace it.

### 3.4 Done checklist (every page)

- [ ] Checked at 360, 390, 768, 1024, 1280 and 1536 px, and in phone landscape
- [ ] Tested on a real phone (iOS Safari and Android Chrome), not only DevTools
- [ ] No sideways page scroll; no text cut off or overlapping
- [ ] Tap targets ≥ 44 px; everything works with touch only
- [ ] Main action reachable with a thumb on phones
- [ ] Images sized per screen, lazy below the fold, no layout jump
- [ ] Works with keyboard only and with reduced motion
- [ ] Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95

## 4. Phase 0: shared foundation

Nothing visible changes page by page until this lands; after it, every page
reuses the same pieces.

### 4.1 Tokens (`tailwind.config.js`, `src/index.css`)

- Colours: `canvas` (warm off-white), `paper` (lighter panels), `ink`
  (near-black), `muted`, `line`, `photo` (image tile), `accent` (`#FE4F02`),
  `tag-green`, `tag-pink`, `tag-blue`.
- Fonts: `font-display` (Anton), `font-mono` (JetBrains Mono), `font-sans`
  (Schibsted Grotesk). Remove the Inter `@import` and the global
  `* { font-family }` rule.
- Type scale: `display` (fluid, up to ~12vw), `h1`–`h3`, `body`, `label`
  (mono, 12px, uppercase, wide tracking).
- Easing: `ease-out-expo` and `ease-jitter` (`cubic-bezier(.5,0,0,1)`) in one
  shared motion file.

### 4.2 Components (`src/components/ui/`)

| Component | What it is |
|---|---|
| `BracketButton` | `[ SEE COLLECTION ]`; the brackets slide apart on hover. Variants: ink, accent, on-image (white) |
| `SectionLabel` | `01. JUST DROPPED` in Anton, accent colour |
| `Tag` | Mono caps in a pill; colour from the badge |
| `CountLink` | `BAG.2`, `FAVORITES.0` |
| `PillMarquee` | Two rows moving in opposite directions; each pill = round thumbnail + label |
| `TextMarquee` | One scrolling band of large text |
| `Reveal` / `SplitReveal` | Fade-up on scroll / headline revealed word by word |
| `TornEdge` | SVG torn-paper edge: top, bottom and vertical split, with a grain overlay |
| `Sticker` | Torn-paper badge ("DISCOUNT") |
| `Skeleton` | Loading blocks in the new palette |

### 4.3 Product card (rebuild `ProductItem`)

4:5 photo on the `photo` tile with square edges, tag top-left, `♡` toggle
top-right, hover swap or zoom. Underneath: name and price in mono caps, list
price struck through. Used on
home, collection, search, wishlist and "complete the look".
`[ + ]` quick-add needs a size picker, so it ships with the shop page (step 3).

### 4.4 Backend (monkedition-be)

`toListItem` in `src/modules/catalog/service.js` gains `badge` and
`hoverImage`, with the badge rules unit-tested in the catalog domain tests.

## 5. Pages, in order

One page per step and per commit, reviewed in the browser on phone and desktop before the next. Each step must pass the §3.4 checklist.

| # | Page | Files | What changes |
|---|---|---|---|
| 1 | **Header, menu, footer** | `Navbar/*`, `Footer.jsx` | **One-row header**: wordmark · SHOP ALL / MEN / WOMEN / ABOUT · theme, search, favourites, account, `BAG (n)`; phones: menu · wordmark · search · `BAG (n)`. **Side drawer menu** from the right (full width on phones): Shop all, Men/Women with collections that expand, Favorites, About, Contact, account links, theme switch. **Footer**: torn edge, wordmark, Shop / Help / Follow links, © and theme switch. No newsletter block (no sign-up service yet) |
| 2 | **Home** | `Home.jsx`, `components/home/*` | **Torn-split hero** from the dashboard slides: colour and greyscale halves joined by a white torn edge (across on phones, down the middle from tablet), white + orange Anton headline, `[ CTA ]`, `01 / 02` controls, 7 s autoplay that pauses on hover/focus/hidden tab/reduced motion, swipe. Then collection pills, "01. Just dropped" (newest 8), Men/Women tiles (greyscale → colour on hover), promise band, "02. Recently viewed" (stored in the visitor's browser by the product page). Old Hero, policy, collection and featured sections removed |
| 3 | **Collection / shop** | `Collection.jsx`, `components/shop/*`, `ui/Sheet`, `ui/Choice` | Anton title with mono count (`MARVEL MODE [ 4 ]`) and breadcrumb; collection pills (tap = just that one, `ALL` = everything); sticky `FILTER (n) +` / `SORT +` bar opening a **bottom sheet on phones, right panel on wider screens** (gender, collections, size, price bands; live results, `[ SHOW N PRODUCTS ]`); removable filter tags; sort by price (in the URL); grid 2/3/4; new loading, empty and error states. **Quick add** `[ + ]` on hover (mouse only): loads the product, shows the sizes in stock for the colour on the card, adds to bag. No Newest sort yet: list results carry no date |
| 4 | **Product page** | `Product.jsx`, `components/product/*`, `ui/Accordion`, `ReviewBox`, `ReviewForm` | Photos: swipe with `2 / 6` counter on phones, stacked on tablet, two-column grid on desktop; tap for full screen. Sticky buy panel: tag, Anton name, rating, mono price with save %, colour swatches (real colour names), square sizes (sold out struck through, Pick a size prompt), `[ ADD TO BAG ]` and `[ BUY NOW ]`, then Details / Description / Additional info / Shipping and returns rows. Then 01 Complete the look (recommendations), 02 Reviews, 03 FAQ (answers from the shipping and returns policies), 04 Recently viewed. Phones and tablets get a pinned price + `[ ADD TO BAG ]` bar once the panel buttons scroll away |
| 5 | **Bag drawer and cart** | `CartSlider.jsx`, `Cart.jsx`, `components/bag/Bag.jsx`, `hooks/useBag.js` | `BAG (n)` drawer: full screen on phones, right panel on wider screens. Lines with photo, name, colour name and size, price (struck MRP), `− n +` stepper, Remove, and a note on lines the server can't sell. Pinned summary: you save, free shipping on prepaid, subtotal, `[ CHECKOUT ]` (same order summary to /place-order as before). `/cart` reuses it as a two-column page. No free-shipping progress bar: shipping is free on every prepaid order, so there is no threshold. Fixed: a guest's bag was lost on reload |
| 6 | **Checkout** | `PlaceOrder.jsx` (render only), `ProfileInputTile`, `ProfileSelectTile` | **Styling only**: same fields, validation, totals, promo, COD email code and payment calls. Numbered steps 01 Contact, 02 Shipping address, 03 Payment (online / cash on delivery as two big choices), `[ PLACE ORDER · ₹total ]`. Summary sticky on the right on desktop; folded into an `ORDER SUMMARY +` bar on phones and tablets. Shipping shows as Free (it was never added to the total). Field labels are now real labels |
| 7 | **Favourites and search** | `Wishlist.jsx`, `Search.jsx`, `SiteSearch.jsx`, `components/shop/ShopBits.jsx` | **Search panel** drops full width from the top: big Anton field, collection pills while empty, instant results as tiles (rows on phones), `[ SEE ALL RESULTS ]`; typing, keyboard and phone-keyboard behaviour unchanged. **Search page**: its own big search field, result count, sticky FILTER (size, price) / SORT bar and sheets like the shop, removable tags, new empty and error states. **Favourites**: Anton title with count, new cards with ✕ to remove and quick add, logged-out, empty and loading states. Spelling: Favourites everywhere. Old filter buttons removed |
| 8 | **Account** | Login, Signup, ForgotPassword, ResetPassword, VerifyEmail, Profile, Orders, Receipt, AddressBook, AccountSecurity, OrderReturns, `components/account/*` | Render only; sign-in, sign-up, lockout, Google, password reset, profile update, addresses, pay/cancel/returns logic unchanged. **Split-screen** auth pages (greyscale product photo + wordmark on the left from tablet up, form on the right) with square fields and inline errors. **Account page**: Hi, name; Details / Addresses / Security on the left, Orders on the right. **Order cards** with a status timeline (Placed → Confirmed → Packed → Shipped → Delivered; label for cancelled, failed, refunded, under review). Initials instead of the default avatar picture. Receipt stays light in dark mode for printing. Fixed: /orders spun forever when logged out |
| 9 | **Content pages** | About, Contact, policies, 404, success, unsubscribe | Same words in the new type and layout. About and Contact use a greyscale product photo instead of the generic stock photos; Contact details are tappable (WhatsApp, email), and Join our team is an email link instead of a coming-soon button. Policy pages: Anton title, mono expandable rows, same text. 404 with giant 4-0-4. Success page restyled. Newsletter box and unused old components removed. Flagged for the copy pass: About says prices from ₹800 (they start at ₹749); success page says 3–5 business days while the shipping policy says dispatch 1–2 days plus 3–7 days delivery |
| 10 | **Copy pass** | messages across the shop | One vocabulary: **bag** (not cart), **favourites** (not wishlist), **log in** (not login) in every toast, error and notice. Facts fixed: About no longer says prices start at ₹800 (they start at ₹749); the success page gives the policy's delivery times (dispatch 1–2 business days, then 3–7 working days). Left as is: cart reminders on the unsubscribe page, because it names the emails |

## 6. Risks

- **Torn paper** can look cheap if the texture is weak. It is built first on
  the home hero and judged there before it is used anywhere else.
- **Text-only navigation** depends on readable mono labels; tested on a phone
  at every step.
- **Checkout** is the riskiest page because of payment logic, so it comes after
  the visual language has settled, and changes there are class names only.
- **The dashboard and Studio** use the same Tailwind config. Renamed or removed
  colour tokens must not break them: existing `orange`, `green`, `gray` scales
  stay until a page no longer needs them.
