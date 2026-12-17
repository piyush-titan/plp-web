# PLP features, modules and edge cases

Everything built into the web PLP prototype, grouped by module, with every scenario the developer needs to handle. Generated from the explorer (`prototype/cases.js`), so it always matches what the explorer shows.

**How to open any scenario:** open the explorer (site root), then either pick **Module → Scenario** in the bar at the top, search all scenarios by keyword, or click a module tab and a case. Each case loads that exact state on the right device; **Copy link** shares it.

Section breaker layout, sizes and a placement simulator: `breakers.html`. Bag page (View bag): `bag.html`.

**22 modules · 243 scenarios**

## Feature inventory

| # | Module | What it covers | Scenarios |
|---|---|---|---:|
| 1 | Page & header | Order: header → breadcrumb → title + count → Shop by store → toolbar (filters, quick chips, sort) → applied filters → rail + grid | 10 |
| 2 | Category pages | Every category with decided smart filters has its own PLP: Earrings, Rings, Bracelets & Bangles (Bracelets, Bangles), Necklaces & Pendants (Necklaces, Pendants), Mangalsutra, Silver Jewellery, Collections, Gifting, plus All Jewellery, Coins and Gift Cards | 15 |
| 3 | Filters · desktop | Left rail, open by default at ≥1024 px | 12 |
| 4 | Filters · mobile & tablet | Mobile (<768): floating pill = Sort · the page’s 2 most-used filter groups (GA) · Filter | 11 |
| 5 | Smart filters | Smart filters (chip row): fixed per page from GA4 “Filter usage – FY” (Total users, 1 Apr – 11 Dec 2026) | 12 |
| 6 | Sort & applied filters | Sort = the live seven options, same labels and order | 4 |
| 7 | Product card | Card = image (up to 4 photos, see “Product photos”) · ribbon (top-left, flush) · image-search icon (bottom-right of image, opens Visual search) · name (2 lines max) · spec line · price · one note line · store line · Add to bag + wishlist side by side | 15 |
| 8 | Product photos | Up to 4 photos per card (first 4 from the catalogue order) | 9 |
| 9 | Visual search | Two entries, one panel: the image-search icon on a tile (“Similar designs”, seeded with that product) and the camera in the header search (“Search by photo”, upload first) | 16 |
| 10 | Add to bag | One CTA slot per card: Add to bag → In bag (solid) | 23 |
| 11 | Frequently bought together | After a successful add, a panel opens directly under the ROW of that product (full grid width), with a notch pointing at it | 10 |
| 12 | Wishlist | Button: 42 px round button beside Add to bag with the live site’s pink heart, no border; lighter than Add to bag so the primary action leads | 4 |
| 13 | Omni · shop by store | Entry points: the “Shop by store” control beside the title, and Stores in the header | 15 |
| 14 | Omni · product in store | Every tile has a store line: “Find in a store” (online + stores) or “Only in Mia stores” (pink) | 15 |
| 15 | Section breakers | Full-width modules inside the grid on a row rhythm: grid row 2, then after every 4 product rows | 11 |
| 16 | Offer · making charges | S09 = the live /cart “Offers & Discounts” card, same structure, copy and states (checked on the live cart, 15 Dec 2026): on select designs, 1 item → 50% off making charges, 2 items+ → 100%. Only eligible designs count; quantity counts | 9 |
| 17 | Personalisation | Five breakers use signals the site already has: recently viewed, wishlist, last visit’s filters on this listing, last ring size picked, date of last visit | 12 |
| 18 | eSpots & trust strip | Top eSpot: one short strip banner above the breadcrumb (desktop 2752×400 ≈ 6.9:1, mobile 1074×450 ≈ 2.4:1) | 8 |
| 19 | Grid layout engine | One engine (layout.js · planGrid) places every section breaker for the live column count: mobile 2 (1 in list view), tablet 3, desktop 3 with filters open / 4 hidden | 8 |
| 20 | Exit intent | Desktop only (≥1024 px with a mouse) | 5 |
| 21 | Loading, empty & errors | Pattern = hybrid Load more (research: PLP-Loading-Pattern-Research.md · build spec: PLP-Loading-Dev-Spec.md) | 14 |
| 22 | Responsive & accessibility | Breakpoints: ≥1280 desktop (rail 272 px + 3 columns, 4 when hidden) · 1024–1279 laptop (rail 248 px + 3, 4 when hidden) · 768–1023 tablet (drawer, 3 columns) · <768 mobile (pill, 2 columns or 1) | 5 |

## 1. Page & header

**Rules**

- Order: header → breadcrumb → title + count → Shop by store → toolbar (filters, quick chips, sort) → applied filters → rail + grid.
- Only a short top eSpot strip above the grid (height capped). The first row of products is visible without scrolling at 1440 × 900 and 390 × 844.
- The count is the search API total. With filters applied it reads “x of y designs”.
- Header = exact copy of the live site: ≥992 px a 70 px white bar (logo, search with rotating words, Gold Price, store, wishlist, cart with count, Login) + 44 px #D14A61 category bar; <992 px a single 70 px row (menu, logo, search, store, wishlist, cart). Header and toolbar are sticky.
- Footer = exact copy of the live site: ≥768 px pink rounded card with link columns, app QR, social and currency; <768 px accordions (+/−), Contact and Social icon rows, currency, app badges. The mobile filter pill hides while the footer is on screen.
- URL holds category, filters, sort and page (history.replaceState), so links, refresh and Back restore the exact view.
- Track: plp_view {category, count, store_id} · category_click.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| H01 | All Jewellery | Default PLP: every card type, live count 2,726. | GET /plp?cgid=all-jewellery. Count from API total. | Any |
| H02 | Earrings | Style facet appears after Metal; style quick chips. | Facet list differs per category; render whatever the API returns, in its order. | Any |
| H03 | Rings | Size facet (MM). Add to bag opens the size picker. | Size values are strings (“16.00 MM”); don’t parse or re-sort them. | Any |
| H04 | Silver Jewellery | No Karatage, Metal or Metal Colour on the live page, so the mobile pill drops the Metal slot. | Pill slots are derived from the facet list, not hard-coded per category. | Any |
| H05 | Coins | Weight facet and quantity stepper. | Live facet title is lowercase “weight”; shown as “Weight”. Fix the label in the catalogue. | Any |
| H06 | Gift Cards (single result) | One product: no rail, smart filters, sort or store row. | Hide controls when results ≤ 1 or the API returns no facets. | Any |
| H07 | Scrolled | Sticky frosted header and toolbar; section breaker in view. | Toolbar is position: sticky under the header; add a shadow when stuck (IntersectionObserver). | Any |
| H08 | Opened from a shared link | Reloads with ?karatage=14&price=10000-25000&sort=asc: same filters and sort. | Implemented: queryToState() on load, syncUrl() (replaceState) on every change. Open site.html on its own to see the address bar. | Any |
| H10 | Footer | Live footer at the end of the page. On mobile, tap a heading to open its links. | Same links, order and assets as miabytanishq.com; currency toggle is visual only here. | Any |
| H09 | Back from a product page | Reloads as if returning from a product: same filters and batches, the product back in view and outlined. | Implemented: saveReturn() on product click, tryRestore() on load (see L10 and the dev spec). | Any |

## 2. Category pages

**Rules**

- Every category with decided smart filters has its own PLP: Earrings, Rings, Bracelets & Bangles (Bracelets, Bangles), Necklaces & Pendants (Necklaces, Pendants), Mangalsutra, Silver Jewellery, Collections, Gifting, plus All Jewellery, Coins and Gift Cards.
- Data for the 9 newer pages comes from the live site (pages-data.js, 11 Dec 2026): the live filter groups, values and counts, and the first 48 designs in live Best Matches order with name, price, photos, stock, attributes and real size variants. The design count in the title is the live total.
- Header category bar opens each page; Bracelets & Bangles and Necklaces & Pendants show their sub-categories as tabs under the title and in the breadcrumb (live mega menu). Mobile: the menu lists all pages.
- Smart filters per page follow SMART_FY (see Smart filters). A chip whose value has no designs among the loaded ones stays hidden.
- Track: plp_view {category, count}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| N01 | All Jewellery | 2,726 designs live · smart filters: 18 KT · Plain gold · Diamond · Earrings · Rings · Gold · Necklaces · 14 KT | ?cat=all | Any |
| N02 | Earrings | 949 designs live · smart filters: 18 KT · Studs · Diamond · Hoops · Gold · Drops · Plain gold · 22 KT | ?cat=earrings | Any |
| N03 | Rings | 537 designs live · smart filters: 18 KT · Plain gold · Diamond · 14 KT · Gold · Silver | ?cat=rings | Any |
| N04 | Bracelets & Bangles | 267 designs live · smart filters: 18 KT · Diamond · Gold · Plain gold · 14 KT · 22 KT · Bracelets | cgid mi-bracelets-and-bangles · ?cat=bb | Any |
| N05 | Bracelets (in Bracelets & Bangles) | 165 designs live · smart filters: 18 KT · Diamond · Gold · Plain gold · Silver · 14 KT · 22 KT | cgid mi-bracelets · ?cat=bracelets | Any |
| N06 | Bangles (in Bracelets & Bangles) | 93 designs live · smart filters: 18 KT · 22 KT · Diamond | cgid mi-bangles · ?cat=bangles | Any |
| N07 | Necklaces & Pendants | 628 designs live · smart filters: Plain gold · 18 KT · Diamond · Gold · 14 KT · Drops · Necklaces · 22 KT | cgid mi-necklaces-and-pendants · ?cat=np | Any |
| N08 | Necklaces (in Necklaces & Pendants) | 259 designs live · smart filters: Plain gold · 18 KT · Diamond · 9 KT · Gold · 14 KT | cgid mi-necklaces-and-pendants-necklaces · ?cat=necklace | Any |
| N09 | Pendants (in Necklaces & Pendants) | 242 designs live · smart filters: Plain gold · 14 KT · Gemstones · Silver · Gold · 18 KT · Diamond · 22 KT | cgid mi-pendants · ?cat=pendants | Any |
| N10 | Mangalsutra | 71 designs live · smart filters: 18 KT · 22 KT · Plain gold · Diamond | cgid mi-mangalsutra · ?cat=mangalsutra | Any |
| N11 | Silver Jewellery | 848 designs live · smart filters: For men · Bracelets · Earrings · Chains · Rings · Bangles · Earrings & Necklace Set · Necklaces | ?cat=silver | Any |
| N12 | Collections | 2,324 designs live · smart filters: Plain gold · Diamond · 14 KT · Earrings · 18 KT · Necklaces · Gold · Rings | cgid mi-collections · ?cat=collections | Any |
| N13 | Gifting | 2,731 designs live · smart filters: Gold · Plain gold · 18 KT · Diamond · 14 KT · Earrings · Gemstones · Bracelets | cgid mi-mia-gifting · ?cat=gifting | Any |
| N14 | Coins | 73 designs live · no smart filters | ?cat=coins | Any |
| N15 | Gift Cards | no smart filters | ?cat=giftcards | Any |

## 3. Filters · desktop

**Rules**

- Left rail, open by default at ≥1024 px. “Hide” collapses it and the grid goes from 3 to 4 columns at every desktop width. The choice is kept for the session.
- Groups, labels and values come from the search API, exactly as on the live site (facets.js is the 30 Nov snapshot). Presentation is data-led (GA4 filter events, 1 Jan – 4 Dec 2026; GA_USAGE in merch.js): groups ordered by use (Karatage 26.7% · Jewellery Type 23.5% · Style 12.8% · Category 11.9% · Metal 8.0% · Shop For 5.7% · Price 5.0% · Availability 2.9% …); the 3 most-used groups on each page open by default, the rest collapsed (any group with a selection opens).
- Value order: scale groups (Karatage, Size, Weight, Price) keep their natural order; list groups sort by use, so the 6 shown before “Show all” are the 6 most used (Category: Earrings, Ring, Chain, Necklace, Bracelet, Bangle).
- Retired: Quick Delivery and Try On are removed everywhere (filters, chips, tags). Availability = “Available only in store” (first: 80% of Availability use) + “Exclude Out Of Stock”; the two are mutually exclusive.
- Checkbox and toggle filters apply instantly. Price applies on Apply or Enter. The grid shows a short skeleton and scrolls back to row 1 only if the shopper is below it.
- Counts are for the current context. Values that would return 0 are disabled, not hidden, so the list never jumps.
- Lists longer than 8 show 6 + “Show all N”. No search inside filters. Selected values always stay visible.
- Filters sit in their own white card on the #F7F5F6 page background (design-system neutral.page), with no inner scrollbar. The card is scroll-aware sticky: if it fits the screen it sticks under the toolbar; if it is taller, it travels with the page until its last group is in view and then stays (16 px above the bottom edge); scrolling up brings it back down, so every group is reachable at any depth. It leaves with the grid at the footer.
- Track: filter_apply {group, value, results} · filter_remove · filter_clear_all · rail_toggle {open}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| D01 | Rail open (default) | Groups ordered by GA usage; the top 3 expanded, the rest collapsed. | Default-open = the page’s 3 most-used groups (All: Karatage, Jewellery Type, Product Category). groupOpen() in core.js; the shopper’s open/close choices win. | Desktop |
| D02 | Rail hidden | Grid goes from 3 to 4 columns; “Show filters” keeps the applied count. | Persist in sessionStorage (“mia-rail”). Animate grid-template-columns; don’t re-fetch. | Desktop |
| D03 | Values selected | Group badges, Clear per group, applied chips, “x of y designs”. | OR within a group, AND across groups (same as live). | Desktop |
| D04 | Zero-result values | With Silver Jewellery selected, values that would return nothing are disabled. | Use API counts in the current context. Never hide them, so the list doesn’t jump. | Desktop |
| D05 | Long list · collapsed | Product Category (19 values) shows the 6 most-used + “Show all 19”. No search box in filters. | Threshold: >8 collapses to 6. Selected values stay visible when collapsed. Filters have no search (removed Dec 2026). | Desktop |
| D07 | Price · budget preset | ₹10K–25K preset applied; inputs show the range. | Presets are shortcuts that write to the existing Price facet (pmin/pmax). | Desktop |
| D08 | Price · min above max | Inline error; nothing is applied. | Validate on Apply/Enter. Empty min = 0, empty max = no upper limit. | Desktop |
| D10 | Dirty Style values (Earrings) | Live values like “Stud” and “Studs”, “Oreange Peel,Hoops” are shown as they are. | Don’t clean in the UI. Catalogue team to merge duplicates and fix spelling at source. | Desktop |
| D11 | Availability: only in store | “Available only in store” on: only pieces sold in Mia stores show; “Exclude Out Of Stock” switches off. | Two switches, mutually exclusive (setFlag in events.js). URL: storeonly=1. Production: map to the store-availability refinement. | Desktop |
| D12 | Retired filters | Quick Delivery and Try On no longer appear, even if the API still returns them. | RETIRED_GROUPS in core.js. Ask the search team to drop both refinements so counts and URLs stay clean. | Desktop |
| D13 | Laptop (1280 px) | Narrower rail (248 px); still 3 columns, 4 when hidden. | CSS only: --rail-w and --cols per breakpoint. | Laptop |
| D14 | Deep scroll (sticky rail) | Scrolled far down: the rail’s end stays in view; scroll up a little and the rail comes back down with the page. | position: sticky + `top` driven by scroll delta (events.js stickRail): clamp(innerHeight − railHeight − 16, top − dy, header + toolbar + 12). Re-clamp on resize and on rail size change (ResizeObserver). Desktop only; drawer/sheets untouched. Do NOT add align-self to .rail: it shrinks the fixed tablet drawer. | Desktop |

## 4. Filters · mobile & tablet

**Rules**

- Mobile (<768): floating pill = Sort · the page’s 2 most-used filter groups (GA) · Filter. All/Earrings/Rings: Karat · Type; Silver: Category · Shop for; Coins: Karat · Metal. Each opens a quick sheet; a dot shows it’s applied.
- Configurable per PLP (CMS “PILL_PIN”): the two quick filters outside the Filter button can be chosen for each listing, so each page shows what its shoppers use most, e.g. Price instead of Type on a budget-led page. Example live in the prototype: Bangles shows Sort · Karat · Price · Filter. A pinned group missing on the page falls back to the next most-used group.
- Filter sheet: two panes (groups | values) on a draft. The button shows the live result count; at 0 it’s disabled with a hint.
- Tablet (768–1023): the Filters button opens the same rail as a left drawer, with a draft and an Apply button.
- The pill hides while a sheet is open and lifts above the sticky bag bar (variant B).
- Track: as desktop + filter_sheet_open {entry: pill | chip}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| M01 | Pill | Sort · Karat · Type · Filter (the two most-used groups); dots and counts show what’s applied. | Fixed, bottom-centre, above the safe area. | Mobile |
| M02 | Sort sheet | Radio list; applies on tap and closes. | — | Mobile |
| M03 | Price sheet | Budget presets and min/max; live count on the button. | — | Mobile |
| M04 | Karat quick sheet | The Karat slot in the pill opens just that group as a sheet. | Pill slots = the 2 most-used groups on the page (GA_USAGE); text only, no icons. | Mobile |
| M05 | Silver: different slots | Pill shows Sort · Category · Shop for · Filter (Silver’s two most-used groups). | A group needs 2+ values to earn a slot. | Mobile |
| M11 | Quick filters set per PLP | Bangles is configured to show Sort · Karat · Price · Filter (Price replaces Type), because Bangles shoppers filter by karat and budget. | PILL_PIN = { bangles: ['karat', 'price'] } (CMS, per listing). Default without a pin: the page's two most-used groups. | Mobile |
| M06 | Filter sheet | Two panes, live order of groups. | — | Mobile |
| M07 | Filter sheet · selected | Group counts on the left, live total on the button. | The draft only applies on the button; closing the sheet discards it. | Mobile |
| M08 | Filter sheet · zero results | Button disabled with a hint to remove a filter. | — | Mobile |
| M09 | Tablet drawer | Filters button opens the rail as a left drawer. | Same component as the desktop rail with a draft and an Apply footer. | Tablet |
| M10 | Tablet drawer · selected | Draft count on Apply; Clear all resets the draft only. | — | Tablet |

## 5. Smart filters

**Rules**

- Smart filters (chip row): fixed per page from GA4 “Filter usage – FY” (Total users, 1 Apr – 11 Dec 2026). A value earns a chip when ≥5% of that page’s filtering users pick it; Shop For “Women” (87–97% of designs everywhere) and the page’s own category are skipped; one chip per label; max 8, ordered by usage. All Jewellery (only 22 filtering users) borrows from the other 12 pages: 3 category chips + 5 material chips. Pages with no data (Coins, Gift Cards) show no chips. Config = SMART_FY in merch.js; SMART_PIN overrides a page for campaigns. A chip only shows if it returns designs. Desktop: ~650 px row centred between Filters and Sort, arrows + fade when it overflows. Unselected = white outlined pill; selected = solid #D14A61 with white text and a × (tap to remove; aria-label “Remove …”).
- Selected chip = solid #D14A61 with a ×: tap to remove. Every chip writes to an existing facet (or a Price preset / Availability), so it also shows in the rail, the applied row and the URL.
- Desktop: ~650 px row centred between Filters and Sort; arrows + edge fade when it overflows. Mobile: edge-to-edge swipe, no arrows.
- Off switch per listing (CMS): hides the row; desktop keeps Filters + Sort, mobile drops the strip.
- Track: quick_chip_click {chip, kind, on}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| Q03 | Chip selected | Selected chips turn solid pink with a × to remove; tap again to clear. | .chip.is-on + ic(close). Same treatment for the Price bands in the rail. | Any |
| Q04 | Campaign override (budget chip) | A sale pins a page’s row: Under ₹10K, ₹10K–25K and In store only on Rings, with ₹10K–25K applied. Price isn’t in the FY page export, so no page gets budget chips by default. | SMART_PIN[page] = [[label, kind, value]]; kinds: facet key · band · flag. Cleared when the campaign ends. | Any |
| Q05 | Chips overflow | Arrows appear at the ends; edges fade. | Arrows only on pointer devices; hidden at each end. | Laptop |
| Q11 | Smart filters off | Quick-filter chips switched off: desktop keeps Filters + Sort; mobile drops the chip strip (pill still has Sort / Filter). | CMS/config flag per listing (toggle “Smart filters” in the explorer). Hide the whole mobile toolbar when there are no chips. | Any |
| Q07 | Empty chips hide | A configured chip that would return nothing is not shown. Rings is pinned with an extra “For kids” chip; there are no kids’ rings, so it doesn’t appear. | chipHas(): facet value present in the listing, or band/flag has results. Never show a chip that leads to zero results. | Any |
| Q12 | Remove with × | Two chips on; the × on each removes just that filter. | aria-label “Remove 18 KT”. Same as removing it in the rail or applied row. | Any |
| Q13 | No “In store only” chip | Store-only is under 5% of filtering users on every page (highest: Mangalsutra 4.8%), so it lives first in the rail’s Availability group, not in the chip row. | Flag storeOnly; turns off “Exclude Out Of Stock”. Add as a chip only via SMART_PIN (store campaigns). | Any |
| Q14 | Silver page chips | For men (23.9%) · Bracelets · Earrings · Chains · Rings · Bangles · Earrings & Necklace Set · Necklaces. Category-led: 13 values clear 5%, the top 8 are kept; Anklets, Pendants, Kada… stay in the rail. | SMART_FY['Silver Jewellery'] | Any |
| Q15 | No smart filters (Coins, Gift Cards) | Coins and Gift Cards have no FY filter data, so the row stays empty: desktop shows Filters + Sort, mobile drops the strip. | No SMART_FY entry → chipList() empty. Add one once the page has ≥1,000 filtering users. | Any |
| Q16 | Smart filters · All Jewellery | 18 KT · Plain gold · Diamond · Earrings · Rings · Gold · Necklaces · 14 KT. Only 22 filtering users here, so the row is borrowed: 5 materials that pass 5% on 9–11 of the other 12 pages, plus the 3 categories most used on mixed listings (Collections, Gifting). | SMART_FY['All Jewellery'] (derived; replace with its own data once it has ≥1,000 filtering users) | Any |
| Q08 | Smart filters · Earrings | 18 KT (35.3%) · Studs (29.3%) · Diamond · Hoops · Gold · Drops · Plain gold · 22 KT. 9 values clear 5%; 14 KT (5.1%) is the one cut by the cap of 8. | SMART_FY.Earrings | Any |
| Q09 | Smart filters · Rings | 18 KT (34.4%) · Plain gold (31.9%) · Diamond (29.6%) · 14 KT · Gold · Silver. Six values clear 5%; Women (6.8%) is skipped as it covers 89% of rings. | SMART_FY.Rings | Any |

## 6. Sort & applied filters

**Rules**

- Sort = the live seven options, same labels and order. Default: Best Matches.
- Filters and Sort (and the mobile pill) are neutral: near-black ink #1F1B1D on a soft grey #F1EEEF, no pink, no hover change. Count badges are near-black.
- Desktop/tablet: dropdown (↑ ↓ to move, Enter to pick, Esc to close). Mobile: sheet.
- Every active filter, including chip ones, shows in the applied row with ✕ and “Clear all”.
- Track: sort_change {from, to} · filter_remove · filter_clear_all.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| Q01 | Sort menu open | Seven live options; current one ticked. | role=listbox, arrow keys, Esc returns focus to the button. | Desktop |
| Q02 | Price (Low To High) | Sort label updates in the button. | — | Any |
| Q06 | Applied row + Clear all | Every filter is removable; Clear all resets to the category. | — | Any |
| Q10 | Filters & Sort tabs open | Rail open and Sort open: both tabs a shade deeper pink. | .tb-filter.is-open · .sort-btn.is-open | Desktop |

## 7. Product card

**Rules**

- Card = image (up to 4 photos, see “Product photos”) · ribbon (top-left, flush) · image-search icon (bottom-right of image, opens Visual search) · name (2 lines max) · spec line · price · one note line · store line · Add to bag + wishlist side by side. Spacing (4 px scale): name→spec 4 · spec→price 10 · price→notes 6 · note→note 4 · ≥14 to store line · store line→CTA 10. Store line + CTAs pin to the tile bottom so CTA rows align.
- Icons = the live site’s own: wishlist heart (heartsmall-red.svg) and shop-similar (frame + magnifier). Wishlist is a round outline button next to Add to bag, filled pink when saved.
- Tags (TAGS in merch.js, CMS): one per card, first match that is ON wins, in this order: In Store › Custom › On Offer › Best Seller › New Arrival › Flat % Off › % off on making charges. Every type has on/off and editable text ({pct} = the offer %). Turning a tag off never touches the offer: price, discount line and cart stay; the next eligible tag (or none) shows.
- Custom tag: any text from the product attribute “tag”. Up to TAG_MAX_CHARS (22, CMS) it sizes to its text; longer text gets a fixed window. Any tag whose text overflows scrolls back and forth (ping-pong: pause, slide to the end, pause, slide back), pauses on hover; reduced motion shows “…”. The making-charge discount sits beside the price and scrolls the same way when it doesn’t fit.
- Look (final): flush to the photo’s top-left corner, curved right end (12 px radius), 24 px tall (22 px mobile). gloss on top; no shine or animation. Colours: Best Seller light gold #C99A1E→#EBC85E · On Offer magenta #9E1463→#D24A97 · New Arrival Mia pink #C23B53→#E9879A · discounts emerald #0B5C4A→#2F977C · In Store plum #5A2953→#9A5A90 · Custom rose gold #9C5236→#D08F6E. Surface 92% → 80% opacity with an 8 px blur; legibility from 700 weight + a text shadow in a darker shade of each tag’s own colour.
- Spec line, highlighted but quiet: karatage as a small chip (gold tint #FFF4D6 / ink #6E5100; silver tint for 925/999), a 9 px metal-colour swatch + colour and metal (“Yellow gold”), then the stone in Mia pink ink with a small diamond glyph. Existing attributes only; no star ratings.
- Price = final price. Any offer shows the struck-out pre-offer price. Flat offers add a green “% off”; making-charge offers add the green “% off making charges” note instead.
- Scarcity = only the real “Only 1 left” (stock = 1). No viewer counts, no timers.
- Store-only pieces: no price, CTA “I’m interested” (lead).
- Whole card opens the PDP. Wishlist, Similar, store line and CTA are separate targets of at least 40 px.
- Images sit in a fixed 1:1 box (no layout shift), lazy-load and fade in; a broken image shows a placeholder.
- Track: product_click {sku, position, list} · similar_open · store_line_click.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| C01 | Default cards | Spec line, price, note, store line, CTA. | Spec = karatage + metal colour + metal · stone, from the search index. | Any |
| C02 | Hover | Hover a card: photo arrows appear, photos auto-advance, Similar button stays. | Only on (hover: hover) devices; touch uses swipe + always-visible small arrows. | Desktop |
| C03 | Ribbons | Solid swallowtail ribbon on the photo, one colour per meaning (gold, magenta, Mia pink, emerald, plum). | RIBBONS in merch.js: ordered rules, first match wins, one per card. In SFCC: product attribute or price-book promo. | Any |
| C21 | Custom tag · long text | Free-text tag “Handcrafted in 14KT gold with natural diamonds” is over 22 characters, so it scrolls back and forth in a fixed window. Any tag that doesn’t fit scrolls the same way. | TAG_MAX_CHARS (custom only) · runTags() switches any overflowing tag to scrolling after layout. CSS: .rb-track loops translateX(−50%) over two copies. | Any |
| C22 | Offer live, tag hidden | The making-charges tag is switched off: the price and “20% off making charges” line stay, no tag on the photo. | TAGS.find(t => t.id === 'making').on = false | Any |
| C23 | Relabelled tag | Best Seller renamed to “Most Loved” in the CMS; same colour and position. | TAGS.find(t => t.id === 'bestseller').label = 'Most Loved' | Any |
| C04 | Only 1 left | Real low stock only. | Show only when online ATS = 1. Never in store mode. | Any |
| C05 | Flat offer | Strike-through price and % off. | — | Any |
| C06 | Making-charge offer | Struck-out pre-offer price + green “% off making charges” note. | — | Any |
| C07 | Store-only piece | No price; “I’m interested” starts the store flow. | — | Any |
| C08 | Gift card | Price range; Choose amount. | — | Any |
| C09 | Coin | Spec shows weight and purity. | — | Any |
| C10 | Broken images | Placeholder keeps the card’s shape. | onerror → placeholder per photo; arrows and dots stay so the slot count is honest. | Any |
| C11 | Long name | Two lines, then an ellipsis. Spec hugs the name (4 px); CTA rows stay aligned. | line-clamp: 2, no reserved min-height (a 1-line name must not leave a blank line). Alignment comes from the tile footer: margin-top: auto. | Any |
| C14 | One per row (mobile) | Bigger pictures on a phone. | Toggle beside the count; kept for the session. | Mobile |

## 8. Product photos

**Rules**

- Up to 4 photos per card (first 4 from the catalogue order). Fixed 1:1 box, lazy-loaded, fade in; no layout shift.
- Arrows on both sides: 30 px frosted circles, vertically centred. Desktop (mouse): arrows only, no swipe/trackpad scroll, no zoom; one clean 0.45 s slide per step. Tablet (touch): swipe, plus quieter arrows (26 px, 78% opacity). Mobile (< 768 px): swipe and dots only, no arrows; the first multi-photo tile plays a one-time swipe hint (see G09).
- Arrows wrap around (4 → 1, 1 → 4). Dots under the photo show position on every device.
- Auto-advance only on pointer hover: first step after 0.8 s, then every 1.8 s; stops when the pointer leaves or an arrow is pressed. No autoplay on touch or with reduced motion.
- Arrows and dots are separate tap targets from the card link; the photo itself opens the product page.
- Track: image_nav {sku, from, to, method: arrow | swipe | auto}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| G01 | Four photos | Dots show 4 photos on every card; first photo shown. | p.imgs.slice(0, 4) | Any |
| G02 | Arrows on hover | Hover any card photo: arrows fade in and photos start to auto-advance. | pointerover (mouse only) → 0.8 s → step, then every 1.8 s. | Desktop |
| G03 | Second photo | Next arrow pressed once on the first cards. | stepSlides(slides, +1): scrollTo next snap point. | Any |
| G04 | Wrap around | On the 4th photo, Next goes back to the 1st. | (i + dir + n) % n | Any |
| G05 | Touch: always-visible arrows | Small, quieter arrows on every card; swipe still works. No autoplay. | @media (hover: none) | Mobile |
| G06 | Fewer than 4 photos | Cards with 2–3 photos show that many dots; 1 photo = no arrows, no dots. | Arrows render only when imgs.length > 1. | Any |
| G07 | One per row (mobile) | Big photos with the same arrows and dots. | — | Mobile |
| G08 | Broken photos | Placeholder keeps the shape; arrows still step through the slots. | onerror → placeholder per slide. | Any |
| G09 | Mobile · swipe hint | No arrows on mobile, dots only. The first tile with more photos glides left to show a slice of the next photo and back (twice) with a “Swipe for more” chip; once per session. | swipeHint() after each grid render: IntersectionObserver (60%) → WAAPI on the slides, 1.3 s × 2. Touch cancels at once. Flag in sessionStorage (mia-swipe-hint). Reduced motion: chip only. | Mobile |

## 9. Visual search

**Rules**

- Two entries, one panel: the image-search icon on a tile (“Similar designs”, seeded with that product) and the camera in the header search (“Search by photo”, upload first). Same flow as the live site.
- Upload: drop, browse, or on mobile “Take a photo” (camera). JPG, PNG, HEIC, WEBP up to 5 MB (live limit). Checked before upload with a clear inline message; nothing is sent until it passes.
- While matching: the photo shows with a match frame and a soft scan line; result cards show as skeletons. Then “Best matches N” + category chips when results span more than one category.
- Results are full product cards in an equal grid (fixed 1:1 photo, 2-line name slot, CTA row pinned to the bottom): price, struck price, name, spec, Add to bag + wishlist. Desktop 3 across with the photo column sticky on the left; tablet 3 across with a photo strip on top; mobile 2 across in a full-height sheet.
- No horizontal scroll anywhere: every grid column is minmax(0, 1fr) and the panel clips overflow.
- Search area: a frame on the photo (white wash outside it, no dark scrim). Drag inside to move, drag a corner to resize, drag on the photo to draw a new area; min 16% of the photo, always inside it. Keyboard: arrows move, Shift + arrows resize. Results refresh when the pointer is released. Several pieces found → white dots; tap one to frame it. Mobile: “Adjust area” enlarges the photo for thumb use.
- Priority: while Visual search is open, no other pop-up may open over it or replace it — including the login pop-up, exit intent, mini-bag, the cookie banner and any marketing or CMS pop-up. They are held (or skipped) until the shopper closes Visual search. Inline feedback inside the panel (e.g. the card turning “In bag”) is fine; a toast may show only if it doesn’t cover the panel.
- Change photo / Search with a photo any time; no match → tips + “Try another photo” + Ask a Mia expert; failure → Try again, photo kept. The photo is used only for this search (say so).
- Track: visual_search_open {entry} · visual_search_upload {size_kb, type} · visual_search_results {n, category} · visual_search_click {sku, position}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| V01 | Similar designs (from a tile) | Image-search icon on a card: panel opens with that product and 3-up best matches. | openVisual({ product }). POST /visual-search { sku }. | Desktop |
| V02 | Searching | Match frame with a soft scan line; skeleton cards. | Show within 100 ms; keep the photo visible. | Desktop |
| V03 | Search by photo (header camera) | Upload state: drop zone, formats + 5 MB, tips, sample photos. | openVisual(). Accept image/*; desktop drag and drop. | Desktop |
| V04 | Photo results | A sample photo searched: framed area and best matches. | Uploaded photo → object URL preview; API returns category + SKUs. | Desktop |
| V05 | Photo too big | A 7.2 MB file is refused before upload with the size and the limit. | Check file.size client-side; never send. | Desktop |
| V06 | Not a photo | A PDF is refused: “Use JPG, PNG or HEIC.” | Check file.type against image/jpeg\|png\|webp\|heic. | Desktop |
| V07 | No match | Tips, Try another photo, Ask a Mia expert. | API returns 0 results or low confidence. | Desktop |
| V08 | Search failed | Try again; the photo stays. | Timeout 8 s → failed state. | Desktop |
| V09 | Add to bag from results | First match added: card turns “In bag”, panel stays. | Same add rules as the grid (ring size, already in bag). | Desktop |
| V10 | Tablet | Photo strip on top, 3 matches across. | — | Tablet |
| V11 | Mobile · similar | Full-height sheet, photo strip, 2 across, equal cards. | — | Mobile |
| V12 | Mobile · search by photo | Upload photo + Take a photo (camera). | <input type=file accept=image/* capture=environment> | Mobile |
| V13 | Several pieces in a photo | Earrings framed; white dots mark the necklace and ring. Tap a dot to search that piece. | API returns regions [{x,y,w,h,category}]; the first (most confident) is pre-selected. | Desktop |
| V14 | Area moved and resized | Frame dragged to the top-left and made smaller: results refresh for that area only. | Send crop {x,y,w,h} in % with the image (or crop client-side). Re-search on pointer release, debounced 280 ms. | Desktop |
| V15 | Mobile · adjust area | Adjust area opens the photo big so the frame is easy to drag with a thumb; Done collapses it. | Small photo strip is not interactive; edit mode enlarges it (touch-action: none on the photo). | Mobile |
| V16 | Similar designs · area | From a tile, the frame covers the piece; tighten it to focus on one motif. | Same frame on product images; spots only when the API finds more than one piece. | Desktop |

## 10. Add to bag

**Rules**

- One CTA slot per card: Add to bag → In bag (solid). Tapping In bag says it’s already there; it never adds a second fine-jewellery piece.
- Sized pieces (rings, bangles, bracelets, mangalsutra, chains): Add to bag opens Select size. Every size Mia sells shows in one view; in-stock sizes are white, the rest grey with “Request” (tap → request form with that size). Size and weight are tied: each in-stock size is a variant with its own gross weight and price, so choosing a weight chooses its size and the price follows. Size guide (live content) opens inside the same sheet.
- Coins: stepper, max 10 per order (confirm with business). Gift cards: amount + quantity.
- Add to bag keeps the shopper on the PLP (no redirect, no new tab): the CTA turns to In bag and the post-add feedback below confirms it. View bag / Checkout are explicit taps.
- After adding, variant A (recommended): desktop mini-bag under the bag icon for 6 s (pauses on hover); tablet and mobile get a toast with “Go to Cart” (opens the bag).
- Variant B (agency’s sticky bar) stays until dismissed. Ship A and B as an A/B test and drop B if it doesn’t lift PLP → checkout.
- If adding fails, the CTA stays as it was and a warning toast offers Retry.
- Track: add_to_cart {sku, size, qty, list, position} · atc_feedback_click {variant, action}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| B01 | Added · mini-bag (A) | Desktop: mini-bag under the bag icon, 6 s, pauses on hover. | Anchored to the bag icon so it’s clear where the item went. | Desktop |
| B02 | Added · toast (A) | Mobile: toast with thumbnail and Checkout. | — | Mobile |
| B03 | Added · sticky bar (B) | Agency variant: bar stays until dismissed. | A/B against A. Success = PLP → checkout starts. | Desktop |
| B04 | Sticky bar on mobile (B) | The pill lifts above the bar. Two stacked bars cost about 140 px of screen. | The main reason A is recommended on mobile. | Mobile |
| B05 | Already in bag | Tapping In bag explains instead of adding again. | — | Any |
| B06 | Ring · select size | In-stock sizes only. | Sizes from the variation API; hide out-of-stock sizes. | Any |
| B07 | Ring · size selected | Button shows the price. | — | Any |
| B08 | Ring · one size left | “Only one size left in stock.” | — | Any |
| B09 | Request a size | Missing sizes become a callback lead. | POST /leads {type: size, sku, size, name, mobile}. | Any |
| B10 | Request a size · errors | Size, name and mobile validated inline. | Mobile: 10 digits, starts with 6–9. | Any |
| B11 | Size request sent | Confirmation with what happens next. | — | Any |
| B12 | Ring in bag | CTA shows the size: “In bag · 16.40 MM”. | — | Any |
| B13 | Coin stepper | Quantity in the CTA; bin icon at 1. | — | Any |
| B14 | Coin limit | Plus disabled at 10; warning toast. | Limit to be confirmed by business. | Any |
| B15 | Gift card amount | Presets, custom amount, quantity. | — | Any |
| B16 | Gift card · invalid | Custom amount out of range. | ₹1,000 to ₹1,00,000. | Any |
| B17 | Add to bag fails | CTA unchanged; warning toast with Retry. | Retry re-sends the same request; no duplicate lines. | Any |
| B18 | Size + weight, many sizes | All sizes in one view; in-stock ones white, the rest grey with “Request”. Weight chips are the in-stock variants: picking 3.74 g selects 17.20 MM and the price follows. | variants(p) = [{size, weight, price}] (live: Tile-LowestGrossWeight per size). Weight chip carries data-size, so one handler keeps both rows in sync. | Any |
| B19 | One size in stock (live norm) | Most live designs have one size in stock: it is pre-selected with its weight and price; every other size is requestable. | Real data: 22 of 24 bangles and every mangalsutra sampled have one in-stock size. | Any |
| B20 | Tap a size not in stock | Opens the request form with that size already chosen. | size-req → lead mode, lead.size preset. | Any |
| B21 | Size guide · rings | Live guide content (how to measure, size ↔ diameter table, tolerance) inside the same sheet. Rows this design has in stock are marked and tappable; others say Request. | MIA_SIZE_GUIDES[sizeChart] (live sizeGuideTemplateHtml). Row ↔ size matched on the unit column (diameter / cm / inches). | Any |
| B22 | Size guide · bracelets (cm) | Bracelet guide: CMS ↔ inches; the bracelet’s in-stock length is marked. | size-chart-bracelets | Any |
| B23 | Size guide · mangalsutra (inches) | Mangalsutra length guide: CMs ↔ inches (no measuring steps on the live guide). | size-chart-Mangalsutra | Mobile |

## 11. Frequently bought together

**Rules**

- After a successful add, a panel opens directly under the ROW of that product (full grid width), with a notch pointing at it. It pushes the products below down; nothing is covered.
- Content: “Frequently bought together” + “Goes well with {product}”, up to 8 cards (photo, price, struck price, spec, offer, Add). Desktop: arrows + scroll; mobile: swipe.
- Source order: co-purchase data (orders, last 180 days) → same collection → complementary or stackable category in the same metal colour and a lower “add-on” price band. Prototype uses the last two (SAMPLE).
- Excludes: the product itself, store-only pieces, gift cards, coins; in store mode only pieces in that store’s stock. Shown only with 2+ matches.
- Add inside the panel: same rules as Add to bag (ring size sheet, already-in-bag); the panel stays and the card turns “In bag”. Adding a different product from the grid moves the panel to that product.
- Closes with ×; one panel at a time. Re-placed after any grid re-render (resize, filters panel, load more); removed if that product is filtered out.
- Track: fbt_view {sku, items} · fbt_add {sku, source_sku, position} · fbt_close.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| F01 | Opens under the row | Earrings added: panel opens below that row with 8 suggestions; notch points at the product. | placeFbt(): after the last grid item that starts on the same row. | Desktop |
| F02 | Mobile | Full-width panel under the 2-tile row; swipe the cards. Toast still confirms the add. | Arrows hidden on mobile. | Mobile |
| F03 | Tablet | Panel under a 3-tile row. | — | Tablet |
| F04 | Added from the panel | First suggestion added: its button turns the same solid pink “In bag” as the grid; panel stays open. | fbtAfterAdd: product already in the open list → refreshFbt(). | Desktop |
| F05 | Last column | Product in the last column: notch moves to the right, panel still under the row. | --nx = tile centre − panel left. | Desktop |
| F06 | Ring from the panel | A ring suggestion needs a size first: size sheet opens. | fbt-add → onAdd(): same rules as the grid CTA. | Desktop |
| F07 | Another product added | Adding a different product from the grid moves the panel to that product’s row. | One panel at a time. | Desktop |
| F08 | No panel: coins | Coins and gift cards don’t get suggestions; only the normal add confirmation. | fbtFor() returns [] for non-fine; FBT_MIN = 2. | Any |
| F09 | Store mode | Suggestions only from the store’s own stock. | stockAt(x, store) > 0. | Desktop |
| F10 | Add failed | No panel when the add fails; warning toast with Retry. | fbtAfterAdd runs only after a successful add. | Any |

## 12. Wishlist

**Rules**

- Button: 42 px round button beside Add to bag with the live site’s pink heart, no border; lighter than Add to bag so the primary action leads. Saved: light-pink fill, filled heart.
- The heart toggles instantly (optimistic) with a toast. Removing offers Undo.
- Logged out: ask to log in, then save the piece they tapped.
- Header wishlist icon stays as on the live site (no count); the saved count is announced to screen readers.
- Wishlist is the shortlist tool (compare was dropped: no evidence it works for jewellery).
- Track: wishlist_add / wishlist_remove {sku, list, logged_in}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| W01 | Saved | Filled heart, toast with View. | — | Any |
| W02 | Removed · Undo | Red toast with Undo. | — | Any |
| W03 | Logged out | Log in to save; the tapped piece is saved after login. | Keep the pending sku through the login redirect. | Any |
| W04 | Several saved | Hearts filled on each saved card; header icon unchanged, as live. | Header matches the live site, which shows no wishlist count. | Any |

## 13. Omni · shop by store

**Rules**

- Entry points: the “Shop by store” control beside the title, and Stores in the header.
- Placement: a one-line control (36 px desktop/tablet, 34 px mobile) right-aligned INSIDE the title row. The row has a fixed height, so switching Shop by store on/off or entering a store never moves the toolbar or grid. Desktop: icon · Shop by store · See what’s on the shelves near you ›. Tablet: icon · Shop by store ›. Mobile: icon · Shop by store, placed before the grid/list toggle (title and count stack on the left; sub-category tabs scroll on one line). In a store: icon · store name (truncates) · Change · ×.
- Master switch: Shop by store can be turned off per listing in the CMS; the control beside the title disappears and any store view returns to online. Explorer: Context toggle “Shop by store on”.
- Store search: Recent + Near you, then search by store name, pincode, city or state. Only stores can be picked.
- Picking a store reloads the PLP with that store’s stock (GET /plp?storeId=): skeleton, then “Rings at Koramangala” and tile lines “In stock” or “Last piece at this store”.
- Filters still work inside a store; counts become the store’s counts.
- ✕ exits the store, so online is always one tap away.
- Track: store_mode_enter {store_id, source} · store_mode_exit · store_search {q, results}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| O01 | Entry points | “Shop by store” beside the title and Stores in the header. | — | Any |
| O02 | Store search · loading | Skeleton rows while GET /stores loads. | Cache the store master for the session. | Any |
| O03 | Store search | Recent + near you. | — | Any |
| O04 | No location | “Use my current location” first. | Ask for geolocation only on tap. | Any |
| O05 | Search · city | “Beng” groups stores by city. | — | Any |
| O06 | Search · state | “Maha” groups by state. | — | Any |
| O07 | Search · pincode | “560038” exact, then close by. | — | Any |
| O08 | Search · store name | “phoenix”. | — | Any |
| O09 | Search · no match | Plain message and city suggestions. | — | Any |
| O10 | Unserved pincode | “No Mia store at 799001 yet.” | — | Any |
| O11 | Opening a store | Skeleton and “Loading store stock…”. | GET /plp?storeId= | Any |
| O12 | Browsing a store | Title names the store; tile lines show shelf stock. | — | Any |
| O13 | Store · filtered | Filters work on store stock; counts are the store’s. | — | Any |
| O14 | Store · empty category | Nothing in this category at this store; try another or shop online. | — | Any |
| O15 | Store · failed to load | Try again or shop online. | — | Any |

## 14. Omni · product in store

**Rules**

- Every tile has a store line: “Find in a store” (online + stores) or “Only in Mia stores” (pink). After a check it shows the result, e.g. “In 3 stores near you”.
- Flow: details (name, mobile, pincode; prefilled where known) → POST /store-availability (creates the lead) → stores with stock, call and directions → Book a visit or Bring it near me.
- Details are asked once per session; later checks go straight to results.
- If the stock lookup fails, the lead is still saved and the shopper can retry.
- Track: store_check_start · store_check_result {near, far} · lead_submit {type, sku}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| P01 | Store lines on tiles | Pink = only in stores; grey = online and in stores. | — | Any |
| P02 | Details · prefilled | Logged in: name and mobile from the profile, pincode from location. | — | Any |
| P03 | Details · empty | Logged out, no location. | — | Any |
| P04 | Details · errors | Name, mobile and pincode validated inline. | Pincode: 6 digits, doesn’t start with 0. | Any |
| P05 | I’m interested | Store-only piece; same flow, callback promised. | — | Any |
| P06 | Checking stores | POST /store-availability in flight. | — | Any |
| P07 | Stores near you | Lead saved, stock per store, call and directions. | — | Any |
| P08 | Not near you | Other cities + Bring it near me. | POST /store-transfers. | Any |
| P09 | Not in any store | Lead still captured; buy online. | — | Any |
| P10 | Store API failed | Lead saved; Try again for stock. | — | Any |
| P11 | Repeat check | Details remembered; straight to results. | — | Any |
| P12 | Book a visit | Store and time only (contact known). | POST /store-visits. | Any |
| P13 | Visit booked | Confirmation. | — | Any |
| P14 | Tiles after checking | “In 3 stores near you” is cached on the tile. | Cache results per sku for the session. | Any |
| P15 | Visit booked on tile | Green line names the store. | — | Any |

## 15. Section breakers

**Rules**

- Full-width modules inside the grid on a row rhythm: grid row 2, then after every 4 product rows. Placed by the layout engine (see “Grid layout engine” and breakers.html).
- Product rails in breakers show 5½ cards on desktop, 4½ on tablet and 2½ on mobile (card width = (rail − gaps) ÷ 5.5), so pieces read at a useful size and the half card signals scroll. Names never set the width: 1 line, then “…”.
- Every breaker = a heading that names the section + a static subheading that sparks the action (e.g. Recently Viewed / Revisit Your Radiance), then its content and one action. No dynamic sentences. Each sits on its own warm surface colour. Heading, subheading, CTA, background, accent (subheading colour) and art are CMS fields per breaker (BREAKER_CMS in merch.js); Gold exchange, Expert and Gifting can take an art photo beside the copy.
- Background per breaker (CMS): a colour (bg, light only) OR an image (bgImage: desktop + mobile files, covers the breaker, colour shows while it loads). Images should be soft, light and text-free so the heading, products and buttons stay readable. Full spec: breakers.html § Content & look.
- Generic breakers: S02 Budget · S03 Complete the set · S05 Gold exchange · S06 Expert · S07 Recently viewed · S08 Gifting · S09 Offer. (S01 Store, S04 Plans and S10 Promise removed.) Personalised S11–S15: see Personalisation.
- Master switch: all section breakers can be turned off per listing in the CMS (individual breakers keep their own eligibility rules). Products flow without gaps. Explorer: Context toggle “Section breakers on”.
- Order = priority (see Personalisation). Each shows only when eligible. Budget, Recently viewed, Gifting and the browsing-based breakers hide once any filter is applied.
- Each has one job and one primary action. All copy is customer-facing (no internal notes on screen); offer terms need business/legal sign-off.
- Track: module_view {id, position} · module_click {id, action}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| S02 | Shop by budget | Goal: Conversion. Forced into the first slot (row 2). | Eligibility: no price filter and the category has a price spread. Hidden when filtered. | Any |
| S03 | Complete the set | Goal: AOV. Forced into the first slot (row 2). | Eligibility: a matching pair exists in the catalogue; not in store mode. | Any |
| S05 | Gold exchange | Goal: Lead · store visit. Forced into the first slot (row 2). | Eligibility: category has gold. | Any |
| S06 | Talk to an expert | Goal: Lead. Forced into the first slot (row 2). | Eligibility: always (lowest priority). | Any |
| S07 | Recently viewed | Goal: Conversion. Forced into the first slot (row 2). | Eligibility: at least 2 recently viewed; not in store mode. Hidden when filtered. | Any |
| S08 | Gifting shortcuts | Goal: Conversion. Forced into the first slot (row 2). | Eligibility: not Coins or Gift Cards. Hidden when filtered. | Any |
| S09 | Making charges offer | Goal: AOV · conversion. Forced into the first slot (row 2). | Eligibility: the listing has offer designs. Jumps to the first slot once an offer design is in the bag. | Any |
| S20 | Filtered: fewer modules | With a filter on, Budget, Recently viewed, Gifting and the browsing-based breakers step aside. | — | Any |
| S25 | All breakers off | Section breakers switched off for this listing: only products (and eSpots, if on). | state.showBreakers = false → eligibleModules() = []. CMS flag per listing. | Any |
| S21 | Default look (CMS) | Each breaker on its own surface colour; Gold exchange with its art photo beside the copy. | BREAKER_CMS[id] = {title, sub, cta, bg, bgImage, accent, img}. bg → --mod-bg, accent → --mod-accent (subheading). | Any |
| S22 | Background image | Gifting with a soft blush background image instead of a flat colour; text and chips sit on top. | BREAKER_CMS.gift.bgImage = { d, m } → --mod-img / --mod-img-m (background-size: cover). Colour stays underneath. | Any |

## 16. Offer · making charges

**Rules**

- S09 = the live /cart “Offers & Discounts” card, same structure, copy and states (checked on the live cart, 15 Dec 2026): on select designs, 1 item → 50% off making charges, 2 items+ → 100%. Only eligible designs count; quantity counts.
- Tiles: only the magenta “On Offer” ribbon marks eligible designs. No offer line on the tile (tile discounts are only flat % off and % off making charges).
- Card: Offers & Discounts · View Details (tier table) · Applicable only on Select Products · Explore Applicable Products (On offer listing). Row: Unlock Savings / Add products to your cart to unlock discounts → Active Discount / 50% off on making charges → Active Discount / 100% off on making charges; right side Next Offer / …% Off on making charges, or “Maximum Discount Unlocked”. Bar 0 → 2 items. Footer: Cart Value (for Discount Applicable Products) · Unlock Discounts or You’re Saving ₹x · Add 1 more item to unlock …% Off. The bag page shows the same card.
- Once an offer design is in the bag, S09 jumps to the first breaker slot. After Add to bag: progress line in the mini-bag (desktop) or toast (mobile).
- Copy is word for word the live cart, including “Add 1 more item to unlock 50% Off” with nothing in the bag.
- Production: eligibility, tiers and making charges from the promotion engine / price breakup. Making charges in the prototype are a sample 23% of price (matches the live cart’s savings).
- Track: offer_view · offer_progress {items, tier} · offer_shop_click · offer_info_open.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| T01 | Tiles: On offer | Eligible designs carry the magenta “On Offer” ribbon only; no offer line on the tile. | OFFER.eligible (promotion engine). Ribbon priority: On offer first. | Any |
| T02 | Breaker · nothing yet | Unlock Savings · Next Offer 50% Off on making charges · bar at 0 · Cart Value ₹0 · Unlock Discounts / Add 1 more item to unlock 50% Off (live copy). | offerCount() = 0. | Any |
| T03 | Breaker · 1 in bag (50%) | Active Discount 50% off on making charges · Next Offer 100% · bar half · You’re Saving ₹x · Add 1 more item to unlock 100% Off. | Breaker moves to the first slot once an offer design is in the bag (prio 1). | Any |
| T04 | Breaker · 2 in bag (100%) | Active Discount 100% off on making charges · “Maximum Discount Unlocked” · full bar · You’re Saving ₹x. | 2+ items, quantity counts. | Any |
| T05 | Added: mini-bag progress | Adding an offer design shows the offer progress inside the mini-bag. | Desktop mini-bag line; mobile toast sub-line. | Desktop |
| T06 | Added: mobile toast | Toast sub-line: “50% off on making charges · Add 1 more item to unlock 100% Off”, action Go to Cart. | — | Mobile |
| T07 | View Details | Tier table as on the live cart: No. of items · Off on making charges (1 item 50%, 2 items+ 100%), Explore Applicable Products. | openOfferInfo() | Any |
| T08 | Explore Applicable Products | Filters the listing to offer designs; “On offer” chip in the applied row, URL ?onoffer=1. | Same refinement as the live “Best Sellers: On offer” value. | Any |
| T09 | Not eligible added | Silver piece added: no offer line, breaker unchanged. | Only eligible items count (live: “Cart Value for Discount Applicable Products”). | Desktop |

## 17. Personalisation

**Rules**

- Five breakers use signals the site already has: recently viewed, wishlist, last visit’s filters on this listing, last ring size picked, date of last visit. No new data collection.
- Build rule (simple and reliable): each personalised breaker = ONE signal + ONE ordinary listing query, no scoring or ML. S11 last filters → same refinements · S12 wishlist → offer / price / stock flags · S13 most-viewed category → that category, unseen designs · S14 last ring size → Rings in that size · S15 last-visit date → New Arrivals (in the most-viewed category if 2+). If the signal is missing, the breaker simply doesn’t show.
- S11 Pick up where you left off · S12 Wishlist nudges (now on offer / price dropped / only 1 left) · S13 Picked for you (most-viewed category, in listing order) · S14 In your ring size · S15 New since your last visit.
- Order by priority: offer in bag 1 · S11 5 · S12 10 · S13 15 · S14 20 · S15 25 · Recently viewed 30 · offer 35 · budget 40 · set 45 · exchange 50 · gifting 55 · expert 70. Each shows only when eligible; the next one takes the slot.
- Copy speaks to the shopper (“you viewed”, “you saved”), never exposes internals. Each has a way out (Not now) or is passive; never more than one personalised breaker in a row.
- Privacy: everything stays on Mia (profile / local storage); a new shopper sees only generic breakers.
- Track: module_view {id, signal} · module_click {id, action} · perso_dismiss {id}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| S11 | Pick up where you left off | Goal: Conversion · returning. Forced into the first slot (row 2). | Eligibility: returning shopper with saved filters for THIS listing that still return designs; not dismissed this visit. Hidden when filtered. | Any |
| S12 | Wishlist nudges | Goal: Conversion · saved. Forced into the first slot (row 2). | Eligibility: logged in and a saved piece is now on offer, dropped in price or down to 1 left. Max 3, in that order. | Any |
| S13 | Picked for you | Goal: Discovery · browsing. Forced into the first slot (row 2). | Eligibility: 3+ viewed products → most-viewed category, then karat, then nearest typical price; excludes viewed and in-bag. Hidden when filtered. | Any |
| S14 | In your ring size | Goal: Conversion · fit. Forced into the first slot (row 2). | Eligibility: a ring size is known (last size picked) on All Jewellery or Rings and no size filter is on; 3+ rings in stock in that size. | Any |
| S15 | New since your last visit | Goal: Discovery · returning. Forced into the first slot (row 2). | Eligibility: returning shopper (last visit known) and 2+ New designs since then, in their top category when possible. Hidden when filtered. | Any |
| Z01 | Returning shopper (default) | Pick up where you left off at row 2, then wishlist nudges, picked for you, new since last visit. | Order by prio: offer-in-bag 1 · resume 5 · wishlist 10 · picked 15 · size 20 · new 25 · recent 30 · offer 35 · budget 40 … | Any |
| Z02 | New shopper | No history: only generic breakers (budget, set, offer, exchange, gifting, expert). | Toggle “Returning shopper” off in Context. | Any |
| Z03 | Resume applied | One tap re-applies last visit’s filters; the breaker disappears (filters on). | Write the same refinements and URL as the rail. | Any |
| Z04 | Resume dismissed | “Not now” hides it for this visit; the next breaker moves up. | Session flag; never show twice in a visit. | Any |
| Z05 | Wishlist nudge · logged out | Not shown: wishlist needs login. | — | Any |
| Z06 | Ring size · all rings | “See all rings in size …” opens Rings filtered to that size. | rsize refinement; a ring matches if that size is in stock. | Any |
| Z07 | Mobile | Same breakers at 2 columns; fixed-width cards, names truncate. | — | Mobile |

## 18. eSpots & trust strip

**Rules**

- Top eSpot: one short strip banner above the breadcrumb (desktop 2752×400 ≈ 6.9:1, mobile 1074×450 ≈ 2.4:1). Height is capped by the viewport so the first product row is always fully visible. Hidden in store mode. Content from the CMS.
- Grid eSpots: placed BEFORE a product index with a tile footprint per breakpoint (1×1, 2×1, 2×2 … 4×2) or a full-row banner. They never count as products and never change what ?page=N contains.
- Grid eSpot = artwork only: the campaign banner with its text and CTA inside the image, no gradient, copy or buttons drawn on top. One image per breakpoint (mobile, tablet/desktop); pick the size that matches the artwork shape (portrait ≈ 2:3 → 1×1 or 2×2; wide ≈ 2.2:1 → full row). The whole banner is the link.
- Master switch: eSpots (top banner + every grid eSpot) can be turned off per listing in the CMS; the grid closes up with no gaps. Explorer: Context toggle “eSpots on”.
- No dense packing: products never reorder. The layout engine snaps an eSpot forward until it fits (full spec and simulator: breakers.html).
- Grid eSpots hide in store mode and when 2 or more filters are applied (content stops being relevant).
- Trust strip: “Lifetime exchange*” (₹ icon) and “Easy Returns*” (return icon) carry asterisks: each needs a T&C line/link. Seamless auto-scrolling marquee under the top eSpot (under the header in store mode). Soft neutral wash, thin pink line icons, no border. Pauses on hover/focus; static and swipeable with reduced motion.
- Copy and claims on eSpots and the trust strip need marketing and legal sign-off.
- Track: espot_view {slot, position} · espot_click {slot, position, target}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| E09 | All eSpots off | Top banner and grid eSpots switched off: the page starts with the trust strip and products fill every slot. | state.showEspots = false → espotsOn() false; #espot-top hidden. CMS flag per listing. | Any |
| E01 | Top eSpot | Finished banner artwork above the trust strip. | Content slot plp-top: finished strip artwork only (text in the image), <picture> with desktop 2752×400 and mobile 1074×450. Rule: first product row images must be fully in the first viewport. Height = natural ratio, capped at max(140px, 100svh − 664px) desktop / max(118px, 100svh − 520px) mobile, object-fit: cover centre. Creative brief: keep text, logo and legal copy in the middle 60% of the height (it may be cropped top/bottom on short screens). | Any |
| E02 | 1×1 eSpot | Sits in the grid like a product, before product 6 (snaps if spacing needs it). | ESPOTS[{anchor: 5, size: '1x1'}] | Any |
| E03 | 2×2 eSpot | Before product 16: the live 9kt hero (portrait, with its own Shop now) as a 2×2 block; products beside it on tablet and desktop. | ESPOTS[{anchor: 15, size: '2x2'}]. On mobile it fills the row (solo) and takes two tile-rows of height. | Any |
| E04 | Full-row eSpot | The live Hornbill hero as a full-width banner before product 35, at the artwork’s own shape (wide on desktop, portrait on mobile). | ESPOTS[{anchor: 34, size: 'row', art: {m, d}}] | Any |
| E05 | Labels off (as shoppers see it) | Turns off the eSpot labels. | Toggle “Show eSpot labels” in Context. | Any |
| E06 | Trust strip | Auto-scrolling marquee under the top banner; pauses on hover. | .trust > ul.tr-track: items rendered twice (2nd copy aria-hidden), CSS translateX(-50%) loop, 40s desktop / 30s mobile. Reduced motion: static, swipeable. | Any |
| E07 | Store mode | eSpots step aside while browsing one store’s stock. | — | Any |

## 19. Grid layout engine

**Rules**

- One engine (layout.js · planGrid) places every section breaker for the live column count: mobile 2 (1 in list view), tablet 3, desktop 3 with filters open / 4 hidden.
- Position: eSpots = before product N; modules = grid row. Size: W×H tiles per breakpoint, clamped to the columns; full-width blocks get an explicit height (rows × measured tile height).
- Snap forward only: products keep flowing until the breaker fits; never backwards, never reordered, never a hole. ≥ 1 product row between breakers; never in row 1.
- Tail: dropped if not enough products follow to fill beside it plus one row. Planned on the full result count so Load more never moves anything on screen.
- Re-plan on any column change: resize, rotation, filters open/closed, list view. Developer page with live renders and a simulator: breakers.html.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| K01 | Mobile · 2 columns | Modules on rows; 1×1 eSpot beside a product; 2×2 fills the row at two tile heights. | planGrid(total, breakers, 2, 'm') | Mobile |
| K02 | Mobile · list view | One column: every breaker becomes full width, one row. | cols = 1 | Mobile |
| K03 | Tablet · 3 columns | 2×2 eSpot beside one product column. | size key 't' | Tablet |
| K04 | Desktop · filters open | 3 columns: 2×2 eSpot with one product column beside it. | size key 'd', cols 3 | Desktop |
| K05 | Desktop · filters hidden | 4 columns: the plan is recalculated; 2×2 with two columns beside it. | Re-plan on rail toggle. | Desktop |
| K06 | Snapped forward | The 1×1 eSpot asked for “before product 6” but waits one product for spacing (mobile). | Notes from planGrid(): “snapped 1 product later”. | Mobile |
| K07 | Filters applied | 2 filters: eSpots step aside, modules that need the unfiltered list too. | espotsOn(): not in store mode and < 2 filters. | Any |
| K08 | After Load more | Second batch appended: nothing above moved; the full-row eSpot lands in batch 2. | Plan on the full result count; emit only items of the new batch. | Desktop |

## 20. Exit intent

**Rules**

- Desktop only (≥1024 px with a mouse). Never on touch devices, and never by hijacking the Back button.
- Fires once per session when the pointer leaves through the top edge, after at least 30 s on the page, and only if nothing was added, saved or requested.
- Three paths: Talk to an expert (lead) · Try it on at a store (store search) · Best sellers (sort). Dismiss with ✕, Esc, the scrim or “Keep browsing”.
- No discount code, no email gate. Run as an A/B test; keep it only if leads rise without hurting bounce.
- Track: exit_intent_shown · exit_intent_click {path} · exit_intent_dismiss.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| X01 | Shown | Three paths, product image from best sellers. | — | Desktop |
| X02 | Path: expert callback | Lead form in the same dialog size. | POST /leads {type: exit-expert}. | Desktop |
| X03 | Live trigger (armed) | Timer already past 30 s: move the mouse out through the top of the page. | mouseout with no relatedTarget and clientY ≤ 4. | Desktop |
| X04 | Suppressed: item in bag | Shoppers who added something never see it. | Also suppressed after a save, a store check or any lead. | Desktop |
| X05 | Suppressed: mobile | No exit intent on touch devices. | Don’t use back-button or tab-switch triggers. | Mobile |

## 21. Loading, empty & errors

**Rules**

- Pattern = hybrid Load more (research: PLP-Loading-Pattern-Research.md · build spec: PLP-Loading-Dev-Spec.md).
- Batch size is fixed per width so ?page=N is stable: 24 (<768) · 36 (768–1023) · 48 (1024–1279) · 60 (≥1280). Each divides evenly by the column counts used at that width.
- Mobile: batches 2 and 3 auto-load when the shopper is ~600 px from the end (IntersectionObserver). From batch 4 a “Show 24 more” button takes over, so the footer is always reachable.
- Tablet & desktop: “Show N more” button from the start, plus page links (1 … 3 4 5 … 9) underneath.
- Button and page links are real <a href="?page=N"> links (crawlable); JS intercepts and appends. Progress: “Showing 48 of 537 designs” + bar.
- URL is rewritten with replaceState on every change (category, sort, filters, store, page). Opening a URL with ?page=3 loads batches 1–3 and scrolls to the start of batch 3.
- Back from a product page returns to the same product: sessionStorage record + manual scroll restoration (and bfcache when the browser keeps the page).
- After a button press, focus moves to the first new product; every batch is announced in a polite live region. Auto-load never moves focus.
- Batches append; earlier tiles and section breakers never re-render or move. First load and filter changes show skeletons in the real grid shape.
- No results: suggest the one removal that brings back the most designs. Errors keep loaded products and filters, with an inline Try again.
- Track: plp_load_more {page, mode: auto|button, shown, total} · plp_page_jump {page} · plp_restore {page, sku} · zero_results {filters} · plp_error {type}.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| L01 | First load | Skeleton tiles in the grid’s shape. | — | Any |
| L02 | Mobile · auto-load | Scroll down: batches 2 and 3 load on their own about 600 px before the end. | IntersectionObserver on #auto-sentinel, rootMargin 0 0 600px 0. Disconnect after it fires; re-arm after render. | Mobile |
| L03 | Mobile · button takes over | After 2 auto batches (72 designs): “Show 24 more” button, footer reachable. | autoMode = mobile && page ≤ 2. From page 3 the tail renders the button. | Mobile |
| L04 | Desktop · Load more + page links | “Show 60 more” button with “Showing 60 of 2,726” and page links underneath. | Button = <a href="?page=2" rel="next">. Page links show 1, last, and current ±1. | Desktop |
| L05 | Loading a batch | Spinner in the tail; progress stays visible. | aria-busy on the tail while loading. | Any |
| L06 | Batch failed | Inline “Try again”; products already loaded stay. | Announced in the live region. Retry re-requests the same page. | Any |
| L07 | Focus after Load more | Button pressed: focus lands on the first new product (pink outline) and the batch is announced. | focus({preventScroll:true}) on [data-page-start=N] .name a; live region: “60 more designs loaded…”. | Desktop |
| L08 | Deep link ?page=3 | Opening a page-3 link loads batches 1–3 and scrolls to where batch 3 starts. | Parse query on load → state.page = 3 → render → scroll to [data-page-start="3"]. | Desktop |
| L09 | Jump with page links | Page link 2 shows batches 1–2 and scrolls to batch 2. | Load-more model: page k = batches 1…k. Each link is a real href for crawlers. | Desktop |
| L10 | Back from a product page | Reloads the page as if returning from a product: same batches, same product in view, briefly outlined. | sessionStorage {search, page, y, sku, at}; restore if same URL and < 30 min; history.scrollRestoration = manual. | Any |
| L11 | End of list | Calm end note and Back to top; page links stay on desktop. | — | Any |
| L12 | No results | Suggests the one removal that brings designs back. | Compute with the facet counts already returned; no extra call. | Any |
| L13 | Network error | Try again keeps filters. | — | Any |
| L14 | Slow network | Turns on Slow network; Load more takes longer and shows the spinner. | — | Any |

## 22. Responsive & accessibility

**Rules**

- Breakpoints: ≥1280 desktop (rail 272 px + 3 columns, 4 when hidden) · 1024–1279 laptop (rail 248 px + 3, 4 when hidden) · 768–1023 tablet (drawer, 3 columns) · <768 mobile (pill, 2 columns or 1).
- Touch targets at least 40 px. Visible focus rings. Overlays trap focus, close on Esc and return focus to the trigger.
- Respects prefers-reduced-motion and prefers-reduced-transparency.
- Prices use tabular figures and en-IN formatting (₹1,00,000).
- Fonts: Albert Sans for text, Fraunces for display. Primary #D14A61.

**Scenarios**

| ID | Scenario | What happens | Developer notes | Device |
|---|---|---|---|---|
| R01 | Desktop 1440 | Rail + 4 columns. | — | Desktop |
| R02 | Laptop 1280 | Rail + 3 columns. | — | Laptop |
| R03 | Tablet 820 | Filters drawer, 3 columns, sort dropdown. | — | Tablet |
| R04 | Mobile 390 | Pill, 2 columns, sheets. | — | Mobile |
| R05 | Keyboard | Sort menu focused; arrows move, Esc closes and returns focus. | — | Desktop |
