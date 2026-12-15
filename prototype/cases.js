/* Mia web PLP · edge-case catalogue + explorer bridge + boot.
   Each tab = one module. Each case = a reproducible state with behaviour + dev notes. */
'use strict';
function go(scen, o) { state.scen = scen; scrollTo(0, 0); render(o); }
const firstOf = fn => results().find(fn);
const RING = () => ALL.find(p => p.cat === 'Ring' && p.kind === 'fine' && p.stock === 'in' && p.metal === 'Gold');
const CONTACT = () => { state.contact = { name: 'Priya Sharma', phone: '98450 12345', pin: '560034' }; };
function at(sel, o) {
  o = o || {};
  setTimeout(() => {
    const el = typeof sel === 'string' ? $(sel) : sel; if (!el) return;
    const y = el.getBoundingClientRect().top + scrollY - (o.top != null ? o.top : innerHeight / 3);
    scrollTo({ top: Math.max(0, y) });
    if (!o.quiet) { el.classList.add('hl-target'); setTimeout(() => el.classList.remove('hl-target'), 1800); }
  }, o.delay || 60);
}
const tileOf = p => '#grid [data-tile="' + p.id + '"]';
const showRail = key => { state.railOpen.add(key); renderRail(); setTimeout(() => { const g = $('#rail [data-g="' + key + '"]'); if (g) $('#rail').scrollTop = g.offsetTop - 8; }, 30); };

const TABS = [
  { id: 'page', label: 'Page & header', rules: [
    'Order: header → breadcrumb → title + count → Shop by store → toolbar (filters, quick chips, sort) → applied filters → rail + grid.',
    'Only a short top eSpot strip above the grid (height capped). The first row of products is visible without scrolling at 1440 × 900 and 390 × 844.',
    'The count is the search API total. With filters applied it reads “x of y designs”.',
    'Header = exact copy of the live site: ≥992 px a 70 px white bar (logo, search with rotating words, Gold Price, store, wishlist, cart with count, Login) + 44 px #D14A61 category bar; <992 px a single 70 px row (menu, logo, search, store, wishlist, cart). Header and toolbar are sticky.',
    'Footer = exact copy of the live site: ≥768 px pink rounded card with link columns, app QR, social and currency; <768 px accordions (+/−), Contact and Social icon rows, currency, app badges. The mobile filter pill hides while the footer is on screen.',
    'URL holds category, filters, sort and page (history.replaceState), so links, refresh and Back restore the exact view.',
    'Track: plp_view {category, count, store_id} · category_click.'] },
  { id: 'pages', label: 'Category pages', rules: [
    'Every category with decided smart filters has its own PLP: Earrings, Rings, Bracelets & Bangles (Bracelets, Bangles), Necklaces & Pendants (Necklaces, Pendants), Mangalsutra, Silver Jewellery, Collections, Gifting, plus All Jewellery, Coins and Gift Cards.',
    'Data for the 9 newer pages comes from the live site (pages-data.js, 11 Dec 2026): the live filter groups, values and counts, and the first 48 designs in live Best Matches order with name, price, photos, stock, attributes and real size variants. The design count in the title is the live total.',
    'Header category bar opens each page; Bracelets & Bangles and Necklaces & Pendants show their sub-categories as tabs under the title and in the breadcrumb (live mega menu). Mobile: the menu lists all pages.',
    'Smart filters per page follow SMART_FY (see Smart filters). A chip whose value has no designs among the loaded ones stays hidden.',
    'Track: plp_view {category, count}.'] },
  { id: 'rail', label: 'Filters · desktop', rules: [
    'Left rail, open by default at ≥1024 px. “Hide” collapses it and the grid goes from 3 to 4 columns at every desktop width. The choice is kept for the session.',
    'Groups, labels and values come from the search API, exactly as on the live site (facets.js is the 30 Nov snapshot). Presentation is data-led (GA4 filter events, 1 Jan – 4 Dec 2026; GA_USAGE in merch.js): groups ordered by use (Karatage 26.7% · Jewellery Type 23.5% · Style 12.8% · Category 11.9% · Metal 8.0% · Shop For 5.7% · Price 5.0% · Availability 2.9% …); the 3 most-used groups on each page open by default, the rest collapsed (any group with a selection opens).',
    'Value order: scale groups (Karatage, Size, Weight, Price) keep their natural order; list groups sort by use, so the 6 shown before “Show all” are the 6 most used (Category: Earrings, Ring, Chain, Necklace, Bracelet, Bangle).',
    'Retired: Quick Delivery and Try On are removed everywhere (filters, chips, tags). Availability = “Available only in store” (first: 80% of Availability use) + “Exclude Out Of Stock”; the two are mutually exclusive.',
    'Checkbox and toggle filters apply instantly. Price applies on Apply or Enter. The grid shows a short skeleton and scrolls back to row 1 only if the shopper is below it.',
    'Counts are for the current context. Values that would return 0 are disabled, not hidden, so the list never jumps.',
    'Lists longer than 8 show 6 + “Show all N”. No search inside filters. Selected values always stay visible.',
    'Filters sit in their own white card on the #F7F5F6 page background (design-system neutral.page), with no inner scrollbar. The card is scroll-aware sticky: if it fits the screen it sticks under the toolbar; if it is taller, it travels with the page until its last group is in view and then stays (16 px above the bottom edge); scrolling up brings it back down, so every group is reachable at any depth. It leaves with the grid at the footer.',
    'Track: filter_apply {group, value, results} · filter_remove · filter_clear_all · rail_toggle {open}.'] },
  { id: 'mfilter', label: 'Filters · mobile & tablet', rules: [
    'Mobile (<768): floating pill = Sort · the page’s 2 most-used filter groups (GA) · Filter. All/Earrings/Rings: Karat · Type; Silver: Category · Shop for; Coins: Karat · Metal. Each opens a quick sheet; a dot shows it’s applied.',
    'Filter sheet: two panes (groups | values) on a draft. The button shows the live result count; at 0 it’s disabled with a hint.',
    'Tablet (768–1023): the Filters button opens the same rail as a left drawer, with a draft and an Apply button.',
    'The pill hides while a sheet is open and lifts above the sticky bag bar (variant B).',
    'Track: as desktop + filter_sheet_open {entry: pill | chip}.'] },
  { id: 'smart', label: 'Smart filters', rules: [
    'Smart filters (chip row): fixed per page from GA4 “Filter usage – FY” (Total users, 1 Apr – 11 Dec 2026). A value earns a chip when ≥5% of that page’s filtering users pick it; Shop For “Women” (87–97% of designs everywhere) and the page’s own category are skipped; one chip per label; max 8, ordered by usage. All Jewellery (only 22 filtering users) borrows from the other 12 pages: 3 category chips + 5 material chips. Pages with no data (Coins, Gift Cards) show no chips. Config = SMART_FY in merch.js; SMART_PIN overrides a page for campaigns. A chip only shows if it returns designs. Desktop: ~650 px row centred between Filters and Sort, arrows + fade when it overflows. Unselected = white outlined pill; selected = solid #D14A61 with white text and a × (tap to remove; aria-label “Remove …”).',
    'Selected chip = solid #D14A61 with a ×: tap to remove. Every chip writes to an existing facet (or a Price preset / Availability), so it also shows in the rail, the applied row and the URL.',
    'Desktop: ~650 px row centred between Filters and Sort; arrows + edge fade when it overflows. Mobile: edge-to-edge swipe, no arrows.',
    'Off switch per listing (CMS): hides the row; desktop keeps Filters + Sort, mobile drops the strip.',
    'Track: quick_chip_click {chip, kind, on}.'] },
  { id: 'sort', label: 'Sort & applied filters', rules: [
    'Sort = the live seven options, same labels and order. Default: Best Matches.',
    'Filters and Sort buttons are tinted light pink so they read as controls, and a shade deeper while open.',
    'Desktop/tablet: dropdown (↑ ↓ to move, Enter to pick, Esc to close). Mobile: sheet.',
    'Every active filter, including chip ones, shows in the applied row with ✕ and “Clear all”.',
    'Track: sort_change {from, to} · filter_remove · filter_clear_all.'] },
  { id: 'card', label: 'Product card', rules: [
    'Card = image (up to 4 photos, see “Product photos”) · ribbon (top-left, flush) · image-search icon (bottom-right of image, opens Visual search) · name (2 lines max) · spec line · price · one note line · store line · Add to bag + wishlist side by side. Spacing (4 px scale): name→spec 4 · spec→price 10 · price→notes 6 · note→note 4 · ≥14 to store line · store line→CTA 10. Store line + CTAs pin to the tile bottom so CTA rows align.',
    'Icons = the live site’s own: wishlist heart (heartsmall-red.svg) and shop-similar (frame + magnifier). Wishlist is a round outline button next to Add to bag, filled pink when saved.',
    'Tags (TAGS in merch.js, CMS): one per card, first match that is ON wins, in this order: In Store › Custom › On Offer › Best Seller › New Arrival › % Off › % off on making charges. Every type has on/off and editable text ({pct} = the offer %). Turning a tag off never touches the offer: price, discount line and cart stay; the next eligible tag (or none) shows.',
    'Custom tag: any text from the product attribute “tag” (e.g. “Lightweight”, “Only 3 made”). Up to TAG_MAX_CHARS (22, CMS) it sizes to its text. Longer text, or ANY tag that doesn’t fit the photo’s width (e.g. “20% off on making charges” on a mobile tile), keeps a fixed window and the text scrolls through it on a loop (pauses 1 s at the start, soft faded edges, pauses on hover). Never “…” except with reduced motion. Full text in the tooltip / aria-label.',
    'Look (final): flush to the photo’s top-left corner, curved right end (12 px radius), 24 px tall (22 px mobile). gloss on top; no shine or animation. Colours: Best Seller light gold #C99A1E→#EBC85E · On Offer magenta #9E1463→#D24A97 · New Arrival Mia pink #C23B53→#E9879A · discounts emerald #0B5C4A→#2F977C · In Store plum #5A2953→#9A5A90 · Custom rose gold #9C5236→#D08F6E. Surface 76% → 56% opacity with an 8 px blur; legibility from 700 weight + a text shadow in a darker shade of each tag’s own colour. (tags.html keeps the 10 explored shapes for reference.)',
    'Spec line, highlighted but quiet: karatage as a small chip (gold tint #FFF4D6 / ink #6E5100; silver tint for 925/999), a 9 px metal-colour swatch + colour and metal (“Yellow gold”), then the stone in Mia pink ink with a small diamond glyph. Existing attributes only; no star ratings.',
    'Price = final price. Any offer shows the struck-out pre-offer price. Flat offers add a green “% off”; making-charge offers add the green “% off making charges” note instead.',
    'Scarcity = only the real “Only 1 left” (stock = 1). No viewer counts, no timers.',
    'Store-only pieces: no price, CTA “I’m interested” (lead).',
    'Whole card opens the PDP. Wishlist, Similar, store line and CTA are separate targets of at least 40 px.',
    'Images sit in a fixed 1:1 box (no layout shift), lazy-load and fade in; a broken image shows a placeholder.',
    'Track: product_click {sku, position, list} · similar_open · store_line_click.'] },
  { id: 'media', label: 'Product photos', rules: [
    'Up to 4 photos per card (first 4 from the catalogue order). Fixed 1:1 box, lazy-loaded, fade in; no layout shift.',
    'Arrows on both sides: 30 px frosted circles, vertically centred. Desktop (mouse): arrows only, no swipe/trackpad scroll, no zoom; one clean 0.45 s slide per step. Tablet (touch): swipe, plus quieter arrows (26 px, 78% opacity). Mobile (< 768 px): swipe and dots only, no arrows; the first multi-photo tile plays a one-time swipe hint (see G09).',
    'Arrows wrap around (4 → 1, 1 → 4). Dots under the photo show position on every device.',
    'Auto-advance only on pointer hover: first step after 0.8 s, then every 1.8 s; stops when the pointer leaves or an arrow is pressed. No autoplay on touch or with reduced motion.',
    'Arrows and dots are separate tap targets from the card link; the photo itself opens the product page.',
    'Track: image_nav {sku, from, to, method: arrow | swipe | auto}.'] },
  { id: 'visual', label: 'Visual search', rules: [
    'Two entries, one panel: the image-search icon on a tile (“Similar designs”, seeded with that product) and the camera in the header search (“Search by photo”, upload first). Same flow as the live site.',
    'Upload: drop, browse, or on mobile “Take a photo” (camera). JPG, PNG, HEIC, WEBP up to 5 MB (live limit). Checked before upload with a clear inline message; nothing is sent until it passes.',
    'While matching: the photo shows with a match frame and a soft scan line; result cards show as skeletons. Then “Best matches N” + category chips when results span more than one category.',
    'Results are full product cards in an equal grid (fixed 1:1 photo, 2-line name slot, CTA row pinned to the bottom): price, struck price, name, spec, Add to bag + wishlist. Desktop 3 across with the photo column sticky on the left; tablet 3 across with a photo strip on top; mobile 2 across in a full-height sheet.',
    'No horizontal scroll anywhere: every grid column is minmax(0, 1fr) and the panel clips overflow.',
    'Search area: a frame on the photo (white wash outside it, no dark scrim). Drag inside to move, drag a corner to resize, drag on the photo to draw a new area; min 16% of the photo, always inside it. Keyboard: arrows move, Shift + arrows resize. Results refresh when the pointer is released. Several pieces found → white dots; tap one to frame it. Mobile: “Adjust area” enlarges the photo for thumb use.',
    'Priority: while Visual search is open, no other pop-up may open over it or replace it — including the login pop-up, exit intent, mini-bag, the cookie banner and any marketing or CMS pop-up. They are held (or skipped) until the shopper closes Visual search. Inline feedback inside the panel (e.g. the card turning “In bag”) is fine; a toast may show only if it doesn’t cover the panel.',
    'Change photo / Search with a photo any time; no match → tips + “Try another photo” + Ask a Mia expert; failure → Try again, photo kept. The photo is used only for this search (say so).',
    'Track: visual_search_open {entry} · visual_search_upload {size_kb, type} · visual_search_results {n, category} · visual_search_click {sku, position}.'] },
  { id: 'bag', label: 'Add to bag', rules: [
    'One CTA slot per card: Add to bag → In bag (solid). Tapping In bag says it’s already there; it never adds a second fine-jewellery piece.',
    'Sized pieces (rings, bangles, bracelets, mangalsutra, chains): Add to bag opens Select size. Every size Mia sells shows in one view; in-stock sizes are white, the rest grey with “Request” (tap → request form with that size). Size and weight are tied: each in-stock size is a variant with its own gross weight and price, so choosing a weight chooses its size and the price follows. Size guide (live content) opens inside the same sheet.',
    'Coins: stepper, max 10 per order (confirm with business). Gift cards: amount + quantity.',
    'Add to bag keeps the shopper on the PLP (no redirect, no new tab): the CTA turns to In bag and the post-add feedback below confirms it. View bag / Checkout are explicit taps.',
    'After adding, variant A (recommended): desktop mini-bag under the bag icon for 6 s (pauses on hover); tablet and mobile get a toast with “Go to Cart” (opens the bag).',
    'Variant B (agency’s sticky bar) stays until dismissed. Ship A and B as an A/B test and drop B if it doesn’t lift PLP → checkout.',
    'If adding fails, the CTA stays as it was and a warning toast offers Retry.',
    'Track: add_to_cart {sku, size, qty, list, position} · atc_feedback_click {variant, action}.'] },
  { id: 'fbt', label: 'Frequently bought together', rules: [
    'After a successful add, a panel opens directly under the ROW of that product (full grid width), with a notch pointing at it. It pushes the products below down; nothing is covered.',
    'Content: “Frequently bought together” + “Goes well with {product}”, up to 8 cards (photo, price, struck price, spec, offer, Add). Desktop: arrows + scroll; mobile: swipe.',
    'Source order: co-purchase data (orders, last 180 days) → same collection → complementary or stackable category in the same metal colour and a lower “add-on” price band. Prototype uses the last two (SAMPLE).',
    'Excludes: the product itself, store-only pieces, gift cards, coins; in store mode only pieces in that store’s stock. Shown only with 2+ matches.',
    'Add inside the panel: same rules as Add to bag (ring size sheet, already-in-bag); the panel stays and the card turns “In bag”. Adding a different product from the grid moves the panel to that product.',
    'Closes with ×; one panel at a time. Re-placed after any grid re-render (resize, filters panel, load more); removed if that product is filtered out.',
    'Track: fbt_view {sku, items} · fbt_add {sku, source_sku, position} · fbt_close.'] },
  { id: 'wish', label: 'Wishlist', rules: [
    'Button: 42 px round button beside Add to bag with the live site’s pink heart, no border; lighter than Add to bag so the primary action leads. Saved: light-pink fill, filled heart.',
    'The heart toggles instantly (optimistic) with a toast. Removing offers Undo.',
    'Logged out: ask to log in, then save the piece they tapped.',
    'Header wishlist icon stays as on the live site (no count); the saved count is announced to screen readers.',
    'Wishlist is the shortlist tool (compare was dropped: no evidence it works for jewellery).',
    'Track: wishlist_add / wishlist_remove {sku, list, logged_in}.'] },
  { id: 'store', label: 'Omni · shop by store', rules: [
    'Entry points: the “Shop by store” control beside the title, and Stores in the header.',
    'Placement: a one-line control (36 px desktop/tablet, 34 px mobile) right-aligned INSIDE the title row. The row has a fixed height, so switching Shop by store on/off or entering a store never moves the toolbar or grid. Desktop: icon · Shop by store · See what’s on the shelves near you ›. Tablet: icon · Shop by store ›. Mobile: icon · Stores (title and count stack on the left). In a store: icon · store name (truncates) · Change · ×.',
    'Master switch: Shop by store can be turned off per listing in the CMS; the control beside the title disappears and any store view returns to online. Explorer: Context toggle “Shop by store on”.',
    'Store search: Recent + Near you, then search by store name, pincode, city or state. Only stores can be picked.',
    'Picking a store reloads the PLP with that store’s stock (GET /plp?storeId=): skeleton, then “Rings at Koramangala” and tile lines “In stock” or “Last piece at this store”.',
    'Filters still work inside a store; counts become the store’s counts.',
    '✕ exits the store, so online is always one tap away.',
    'Track: store_mode_enter {store_id, source} · store_mode_exit · store_search {q, results}.'] },
  { id: 'pstore', label: 'Omni · product in store', rules: [
    'Every tile has a store line: “Find in a store” (online + stores) or “Only in Mia stores” (pink). After a check it shows the result, e.g. “In 3 stores near you”.',
    'Flow: details (name, mobile, pincode; prefilled where known) → POST /store-availability (creates the lead) → stores with stock, call and directions → Book a visit or Bring it near me.',
    'Details are asked once per session; later checks go straight to results.',
    'If the stock lookup fails, the lead is still saved and the shopper can retry.',
    'Track: store_check_start · store_check_result {near, far} · lead_submit {type, sku}.'] },
  { id: 'mods', label: 'Section breakers', rules: [
    'Full-width modules inside the grid on a row rhythm: grid row 2, then after every 4 product rows. Placed by the layout engine (see “Grid layout engine” and breakers.html).',
    'Product rails in breakers show 5½ cards on desktop, 4½ on tablet and 2½ on mobile (card width = (rail − gaps) ÷ 5.5), so pieces read at a useful size and the half card signals scroll. Names never set the width: 1 line, then “…”.',
    'Every breaker = a heading that names the section + a static subheading that sparks the action (e.g. Recently Viewed / Revisit Your Radiance), then its content and one action. No dynamic sentences. Each sits on its own warm surface colour. Heading, subheading, CTA, background, accent (subheading colour) and art are CMS fields per breaker (BREAKER_CMS in merch.js); Gold exchange, Expert and Gifting can take an art photo beside the copy.',
    'Background per breaker (CMS): a colour (bg, light only) OR an image (bgImage: desktop + mobile files, covers the breaker, colour shows while it loads). Images should be soft, light and text-free so the heading, products and buttons stay readable. Full spec: breakers.html § Content & look.',
    'Generic breakers: S02 Budget · S03 Complete the set · S05 Gold exchange · S06 Expert · S07 Recently viewed · S08 Gifting · S09 Offer. (S01 Store, S04 Plans and S10 Promise removed.) Personalised S11–S15: see Personalisation.',
    'Master switch: all section breakers can be turned off per listing in the CMS (individual breakers keep their own eligibility rules). Products flow without gaps. Explorer: Context toggle “Section breakers on”.',
    'Order = priority (see Personalisation). Each shows only when eligible. Budget, Recently viewed, Gifting and the browsing-based breakers hide once any filter is applied.',
    'Each has one job and one primary action. All copy is customer-facing (no internal notes on screen); offer terms need business/legal sign-off.',
    'Track: module_view {id, position} · module_click {id, action}.'] },
  { id: 'offer', label: 'Offer · making charges', rules: [
    'S09 = the live /cart “Offers & Discounts” card, same structure, copy and states (checked on the live cart, 15 Dec 2026): on select designs, 1 item → 50% off making charges, 2 items+ → 100%. Only eligible designs count; quantity counts.',
    'Tiles: only the magenta “On Offer” ribbon marks eligible designs. No offer line on the tile (tile discounts are only flat % off and % off making charges).',
    'Card: Offers & Discounts · View Details (tier table) · Applicable only on Select Products · Explore Applicable Products (On offer listing). Row: Unlock Savings / Add products to your cart to unlock discounts → Active Discount / 50% off on making charges → Active Discount / 100% off on making charges; right side Next Offer / …% Off on making charges, or “Maximum Discount Unlocked”. Bar 0 → 2 items. Footer: Cart Value (for Discount Applicable Products) · Unlock Discounts or You’re Saving ₹x · Add 1 more item to unlock …% Off. The bag page shows the same card.',
    'Once an offer design is in the bag, S09 jumps to the first breaker slot. After Add to bag: progress line in the mini-bag (desktop) or toast (mobile).',
    'Copy is word for word the live cart, including “Add 1 more item to unlock 50% Off” with nothing in the bag.',
    'Production: eligibility, tiers and making charges from the promotion engine / price breakup. Making charges in the prototype are a sample 23% of price (matches the live cart’s savings).',
    'Track: offer_view · offer_progress {items, tier} · offer_shop_click · offer_info_open.'] },
  { id: 'perso', label: 'Personalisation', rules: [
    'Five breakers use signals the site already has: recently viewed, wishlist, last visit’s filters on this listing, last ring size picked, date of last visit. No new data collection.',
    'Build rule (simple and reliable): each personalised breaker = ONE signal + ONE ordinary listing query, no scoring or ML. S11 last filters → same refinements · S12 wishlist → offer / price / stock flags · S13 most-viewed category → that category, unseen designs · S14 last ring size → Rings in that size · S15 last-visit date → New Arrivals (in the most-viewed category if 2+). If the signal is missing, the breaker simply doesn’t show.',
    'S11 Pick up where you left off · S12 Wishlist nudges (now on offer / price dropped / only 1 left) · S13 Picked for you (most-viewed category, in listing order) · S14 In your ring size · S15 New since your last visit.',
    'Order by priority: offer in bag 1 · S11 5 · S12 10 · S13 15 · S14 20 · S15 25 · Recently viewed 30 · offer 35 · budget 40 · set 45 · exchange 50 · gifting 55 · expert 70. Each shows only when eligible; the next one takes the slot.',
    'Copy speaks to the shopper (“you viewed”, “you saved”), never exposes internals. Each has a way out (Not now) or is passive; never more than one personalised breaker in a row.',
    'Privacy: everything stays on Mia (profile / local storage); a new shopper sees only generic breakers.',
    'Track: module_view {id, signal} · module_click {id, action} · perso_dismiss {id}.'] },
  { id: 'merch', label: 'eSpots & trust strip', rules: [
    'Top eSpot: one short strip banner above the breadcrumb (desktop 2752×400 ≈ 6.9:1, mobile 1074×450 ≈ 2.4:1). Height is capped by the viewport so the first product row is always fully visible. Hidden in store mode. Content from the CMS.',
    'Grid eSpots: placed BEFORE a product index with a tile footprint per breakpoint (1×1, 2×1, 2×2 … 4×2) or a full-row banner. They never count as products and never change what ?page=N contains.',
    'Grid eSpot = artwork only: the campaign banner with its text and CTA inside the image, no gradient, copy or buttons drawn on top. One image per breakpoint (mobile, tablet/desktop); pick the size that matches the artwork shape (portrait ≈ 2:3 → 1×1 or 2×2; wide ≈ 2.2:1 → full row). The whole banner is the link.',
    'Master switch: eSpots (top banner + every grid eSpot) can be turned off per listing in the CMS; the grid closes up with no gaps. Explorer: Context toggle “eSpots on”.',
    'No dense packing: products never reorder. The layout engine snaps an eSpot forward until it fits (full spec and simulator: breakers.html).',
    'Grid eSpots hide in store mode and when 2 or more filters are applied (content stops being relevant).',
    'Trust strip: “Lifetime exchange*” (₹ icon) and “Easy Returns*” (return icon) carry asterisks: each needs a T&C line/link. Seamless auto-scrolling marquee under the top eSpot (under the header in store mode). Soft neutral wash, thin pink line icons, no border. Pauses on hover/focus; static and swipeable with reduced motion.',
    'Copy and claims on eSpots and the trust strip need marketing and legal sign-off.',
    'Track: espot_view {slot, position} · espot_click {slot, position, target}.'] },
  { id: 'layout', label: 'Grid layout engine', rules: [
    'One engine (layout.js · planGrid) places every section breaker for the live column count: mobile 2 (1 in list view), tablet 3, desktop 3 with filters open / 4 hidden.',
    'Position: eSpots = before product N; modules = grid row. Size: W×H tiles per breakpoint, clamped to the columns; full-width blocks get an explicit height (rows × measured tile height).',
    'Snap forward only: products keep flowing until the breaker fits; never backwards, never reordered, never a hole. ≥ 1 product row between breakers; never in row 1.',
    'Tail: dropped if not enough products follow to fill beside it plus one row. Planned on the full result count so Load more never moves anything on screen.',
    'Re-plan on any column change: resize, rotation, filters open/closed, list view. Developer page with live renders and a simulator: breakers.html.'] },
  { id: 'exit', label: 'Exit intent', rules: [
    'Desktop only (≥1024 px with a mouse). Never on touch devices, and never by hijacking the Back button.',
    'Fires once per session when the pointer leaves through the top edge, after at least 30 s on the page, and only if nothing was added, saved or requested.',
    'Three paths: Talk to an expert (lead) · Try it on at a store (store search) · Best sellers (sort). Dismiss with ✕, Esc, the scrim or “Keep browsing”.',
    'No discount code, no email gate. Run as an A/B test; keep it only if leads rise without hurting bounce.',
    'Track: exit_intent_shown · exit_intent_click {path} · exit_intent_dismiss.'] },
  { id: 'sys', label: 'Loading, empty & errors', rules: [
    'Pattern = hybrid Load more (research: PLP-Loading-Pattern-Research.md · build spec: PLP-Loading-Dev-Spec.md).',
    'Batch size is fixed per width so ?page=N is stable: 24 (<768) · 36 (768–1023) · 48 (1024–1279) · 60 (≥1280). Each divides evenly by the column counts used at that width.',
    'Mobile: batches 2 and 3 auto-load when the shopper is ~600 px from the end (IntersectionObserver). From batch 4 a “Show 24 more” button takes over, so the footer is always reachable.',
    'Tablet & desktop: “Show N more” button from the start, plus page links (1 … 3 4 5 … 9) underneath.',
    'Button and page links are real <a href="?page=N"> links (crawlable); JS intercepts and appends. Progress: “Showing 48 of 537 designs” + bar.',
    'URL is rewritten with replaceState on every change (category, sort, filters, store, page). Opening a URL with ?page=3 loads batches 1–3 and scrolls to the start of batch 3.',
    'Back from a product page returns to the same product: sessionStorage record + manual scroll restoration (and bfcache when the browser keeps the page).',
    'After a button press, focus moves to the first new product; every batch is announced in a polite live region. Auto-load never moves focus.',
    'Batches append; earlier tiles and section breakers never re-render or move. First load and filter changes show skeletons in the real grid shape.',
    'No results: suggest the one removal that brings back the most designs. Errors keep loaded products and filters, with an inline Try again.',
    'Track: plp_load_more {page, mode: auto|button, shown, total} · plp_page_jump {page} · plp_restore {page, sku} · zero_results {filters} · plp_error {type}.'] },
  { id: 'resp', label: 'Responsive & accessibility', rules: [
    'Breakpoints: ≥1280 desktop (rail 272 px + 3 columns, 4 when hidden) · 1024–1279 laptop (rail 248 px + 3, 4 when hidden) · 768–1023 tablet (drawer, 3 columns) · <768 mobile (pill, 2 columns or 1).',
    'Touch targets at least 40 px. Visible focus rings. Overlays trap focus, close on Esc and return focus to the trigger.',
    'Respects prefers-reduced-motion and prefers-reduced-transparency.',
    'Prices use tabular figures and en-IN formatting (₹1,00,000).',
    'Fonts: Albert Sans for text, Fraunces for display. Primary #D14A61.'] }
];

const CASES = [
  /* Page */
  { tab: 'page', id: 'H01', t: 'All Jewellery', d: 'Default PLP: every card type, live count 2,726.', dev: 'GET /plp?cgid=all-jewellery. Count from API total.', run: () => go('all') },
  { tab: 'page', id: 'H02', t: 'Earrings', d: 'Style facet appears after Metal; style quick chips.', dev: 'Facet list differs per category; render whatever the API returns, in its order.', run: () => go('earrings') },
  { tab: 'page', id: 'H03', t: 'Rings', d: 'Size facet (MM). Add to bag opens the size picker.', dev: 'Size values are strings (“16.00 MM”); don’t parse or re-sort them.', run: () => go('rings') },
  { tab: 'page', id: 'H04', t: 'Silver Jewellery', d: 'No Karatage, Metal or Metal Colour on the live page, so the mobile pill drops the Metal slot.', dev: 'Pill slots are derived from the facet list, not hard-coded per category.', run: () => go('silver') },
  { tab: 'page', id: 'H05', t: 'Coins', d: 'Weight facet and quantity stepper.', dev: 'Live facet title is lowercase “weight”; shown as “Weight”. Fix the label in the catalogue.', run: () => go('coins') },
  { tab: 'page', id: 'H06', t: 'Gift Cards (single result)', d: 'One product: no rail, smart filters, sort or store row.', dev: 'Hide controls when results ≤ 1 or the API returns no facets.', run: () => go('giftcards') },
  { tab: 'page', id: 'H07', t: 'Scrolled', d: 'Sticky frosted header and toolbar; section breaker in view.', dev: 'Toolbar is position: sticky under the header; add a shadow when stuck (IntersectionObserver).', run: () => { go('all'); setTimeout(() => scrollTo(0, 1500), 80); } },
  { tab: 'page', id: 'H08', t: 'Opened from a shared link', d: 'Reloads with ?karatage=14&price=10000-25000&sort=asc: same filters and sort.', dev: 'Implemented: queryToState() on load, syncUrl() (replaceState) on every change. Open site.html on its own to see the address bar.', run: () => { history.replaceState(null, '', '?karatage=14&price=10000-25000&sort=asc'); try { sessionStorage.removeItem('mia-plp-return'); } catch (e) { } location.reload(); } },
  { tab: 'page', id: 'H10', t: 'Footer', d: 'Live footer at the end of the page. On mobile, tap a heading to open its links.', dev: 'Same links, order and assets as miabytanishq.com; currency toggle is visual only here.', run: () => { go('all'); setTimeout(() => scrollTo(0, document.body.scrollHeight), 80); } },
  { tab: 'page', id: 'H09', t: 'Back from a product page', d: 'Reloads as if returning from a product: same filters and batches, the product back in view and outlined.', dev: 'Implemented: saveReturn() on product click, tryRestore() on load (see L10 and the dev spec).', run: () => { state.f.karat.add('14'); state.page = 2; go('all'); const p = results()[Math.min(results().length - 1, Math.round(pageSize() * 1.2))]; saveReturn(p); location.reload(); } },
  /* Desktop rail */
  { tab: 'rail', id: 'D01', t: 'Rail open (default)', d: 'Groups ordered by GA usage; the top 3 expanded, the rest collapsed.', dev: 'Default-open = the page’s 3 most-used groups (All: Karatage, Jewellery Type, Product Category). groupOpen() in core.js; the shopper’s open/close choices win.', device: 'd', run: () => go('all') },
  { tab: 'rail', id: 'D02', t: 'Rail hidden', d: 'Grid goes from 3 to 4 columns; “Show filters” keeps the applied count.', dev: 'Persist in sessionStorage (“mia-rail”). Animate grid-template-columns; don’t re-fetch.', device: 'd', run: () => { state.rail = false; state.f.karat.add('14'); go('all'); } },
  { tab: 'rail', id: 'D03', t: 'Values selected', d: 'Group badges, Clear per group, applied chips, “x of y designs”.', dev: 'OR within a group, AND across groups (same as live).', device: 'd', run: () => { state.f.type.add('Diamond Jewellery'); state.f.karat.add('14'); go('all'); } },
  { tab: 'rail', id: 'D04', t: 'Zero-result values', d: 'With Silver Jewellery selected, values that would return nothing are disabled.', dev: 'Use API counts in the current context. Never hide them, so the list doesn’t jump.', device: 'd', run: () => { state.f.type.add('Silver Jewellery'); go('all'); showRail('karat'); } },
  { tab: 'rail', id: 'D05', t: 'Long list · collapsed', d: 'Product Category (19 values) shows the 6 most-used + “Show all 19”. No search box in filters.', dev: 'Threshold: >8 collapses to 6. Selected values stay visible when collapsed. Filters have no search (removed Dec 2026).', device: 'd', run: () => { go('all'); showRail('cat'); } },
  { tab: 'rail', id: 'D07', t: 'Price · budget preset', d: '₹10K–25K preset applied; inputs show the range.', dev: 'Presets are shortcuts that write to the existing Price facet (pmin/pmax).', device: 'd', run: () => { state.f.price = { min: 10000, max: 25000 }; go('all'); showRail('price'); } },
  { tab: 'rail', id: 'D08', t: 'Price · min above max', d: 'Inline error; nothing is applied.', dev: 'Validate on Apply/Enter. Empty min = 0, empty max = no upper limit.', device: 'd', run: () => { go('all'); state.priceErr = { min: '50,000', max: '10,000', msg: 'Maximum must be more than minimum' }; showRail('price'); } },
  { tab: 'rail', id: 'D10', t: 'Dirty Style values (Earrings)', d: 'Live values like “Stud” and “Studs”, “Oreange Peel,Hoops” are shown as they are.', dev: 'Don’t clean in the UI. Catalogue team to merge duplicates and fix spelling at source.', device: 'd', run: () => { state.railMore.add('style'); go('earrings'); showRail('style'); } },
  { tab: 'rail', id: 'D11', t: 'Availability: only in store', d: '“Available only in store” on: only pieces sold in Mia stores show; “Exclude Out Of Stock” switches off.', dev: 'Two switches, mutually exclusive (setFlag in events.js). URL: storeonly=1. Production: map to the store-availability refinement.', device: 'd', run: () => { state.f.storeOnly = true; go('all'); showRail('avail'); } },
  { tab: 'rail', id: 'D12', t: 'Retired filters', d: 'Quick Delivery and Try On no longer appear, even if the API still returns them.', dev: 'RETIRED_GROUPS in core.js. Ask the search team to drop both refinements so counts and URLs stay clean.', device: 'd', run: () => go('all') },
  { tab: 'rail', id: 'D13', t: 'Laptop (1280 px)', d: 'Narrower rail (248 px); still 3 columns, 4 when hidden.', dev: 'CSS only: --rail-w and --cols per breakpoint.', device: 'l', run: () => go('all') },
  { tab: 'rail', id: 'D14', t: 'Deep scroll (sticky rail)', d: 'Scrolled far down: the rail’s end stays in view; scroll up a little and the rail comes back down with the page.', dev: 'position: sticky + `top` driven by scroll delta (events.js stickRail): clamp(innerHeight − railHeight − 16, top − dy, header + toolbar + 12). Re-clamp on resize and on rail size change (ResizeObserver). Desktop only; drawer/sheets untouched. Do NOT add align-self to .rail: it shrinks the fixed tablet drawer.', device: 'd', run: () => { go('all'); setTimeout(() => scrollTo(0, 3000), 80); } },
  /* Mobile & tablet */
  { tab: 'mfilter', id: 'M01', t: 'Pill', d: 'Sort · Karat · Type · Filter (the two most-used groups); dots and counts show what’s applied.', dev: 'Fixed, bottom-centre, above the safe area.', device: 'm', run: () => { state.f.karat.add('14'); go('all'); } },
  { tab: 'mfilter', id: 'M02', t: 'Sort sheet', d: 'Radio list; applies on tap and closes.', dev: '', device: 'm', run: () => { go('all'); openSort(); } },
  { tab: 'mfilter', id: 'M03', t: 'Price sheet', d: 'Budget presets and min/max; live count on the button.', dev: '', device: 'm', run: () => { go('all'); openQuick('price', 'Price'); } },
  { tab: 'mfilter', id: 'M04', t: 'Karat quick sheet', d: 'The Karat slot in the pill opens just that group as a sheet.', dev: 'Pill slots = the 2 most-used groups on the page (GA_USAGE); text only, no icons.', device: 'm', run: () => { go('all'); openQuick('karat', 'Karatage'); sheetCtx.f.karat.add('18'); drawQuick(); } },
  { tab: 'mfilter', id: 'M05', t: 'Silver: different slots', d: 'Pill shows Sort · Category · Shop for · Filter (Silver’s two most-used groups).', dev: 'A group needs 2+ values to earn a slot.', device: 'm', run: () => go('silver') },
  { tab: 'mfilter', id: 'M06', t: 'Filter sheet', d: 'Two panes, live order of groups.', dev: '', device: 'm', run: () => { go('all'); openFilters(); } },
  { tab: 'mfilter', id: 'M07', t: 'Filter sheet · selected', d: 'Group counts on the left, live total on the button.', dev: 'The draft only applies on the button; closing the sheet discards it.', device: 'm', run: () => { go('all'); openFilters('karat'); sheetCtx.f.type.add('Diamond Jewellery'); sheetCtx.f.karat.add('14'); drawFilters(); } },
  { tab: 'mfilter', id: 'M08', t: 'Filter sheet · zero results', d: 'Button disabled with a hint to remove a filter.', dev: '', device: 'm', run: () => { go('all'); openFilters('price'); sheetCtx.f.price = { min: 0, max: 500 }; drawFilters(); } },
  { tab: 'mfilter', id: 'M09', t: 'Tablet drawer', d: 'Filters button opens the rail as a left drawer.', dev: 'Same component as the desktop rail with a draft and an Apply footer.', device: 't', run: () => { go('all'); openRailDrawer(); } },
  { tab: 'mfilter', id: 'M10', t: 'Tablet drawer · selected', d: 'Draft count on Apply; Clear all resets the draft only.', dev: '', device: 't', run: () => { go('all'); openRailDrawer(); railDraft.metal.add('Silver'); railDraft.shopFor.add('Women'); renderRail(); } },
  /* Sort & chips */
  { tab: 'sort', id: 'Q01', t: 'Sort menu open', d: 'Seven live options; current one ticked.', dev: 'role=listbox, arrow keys, Esc returns focus to the button.', device: 'd', run: () => { go('all'); state.sortOpen = true; renderToolbar(); } },
  { tab: 'sort', id: 'Q02', t: 'Price (Low To High)', d: 'Sort label updates in the button.', dev: '', run: () => { state.sort = 'asc'; go('all'); } },
  { tab: 'smart', id: 'Q03', t: 'Chip selected', d: 'Selected chips turn solid pink with a × to remove; tap again to clear.', dev: '.chip.is-on + ic(close). Same treatment for the Price bands in the rail.', run: () => { state.f.karat.add('18'); state.f.type.add('Gold Jewellery'); go('rings'); } },
  { tab: 'smart', id: 'Q04', t: 'Campaign override (budget chip)', d: 'A sale pins a page’s row: Under ₹10K, ₹10K–25K and In store only on Rings, with ₹10K–25K applied. Price isn’t in the FY page export, so no page gets budget chips by default.', dev: 'SMART_PIN[page] = [[label, kind, value]]; kinds: facet key · band · flag. Cleared when the campaign ends.', run: () => { SMART_PIN.rings = [['Under ₹10K', 'band', 'u10'], ['₹10K–25K', 'band', '10-25'], ['In store only', 'flag', 'storeOnly']].concat(SMART_FY.Rings.slice(0, 4)); state.f.price = { min: 10000, max: 25000 }; go('rings'); } },
  { tab: 'smart', id: 'Q05', t: 'Chips overflow', d: 'Arrows appear at the ends; edges fade.', dev: 'Arrows only on pointer devices; hidden at each end.', device: 'l', run: () => go('earrings') },
  { tab: 'sort', id: 'Q06', t: 'Applied row + Clear all', d: 'Every filter is removable; Clear all resets to the category.', dev: '', run: () => { state.f.type.add('Diamond Jewellery'); state.f.karat.add('14'); state.f.colour.add('Yellow'); state.f.price = { min: 10000, max: 25000 }; go('all'); } },
  { tab: 'smart', id: 'Q11', t: 'Smart filters off', d: 'Quick-filter chips switched off: desktop keeps Filters + Sort; mobile drops the chip strip (pill still has Sort / Filter).', dev: 'CMS/config flag per listing (toggle “Smart filters” in the explorer). Hide the whole mobile toolbar when there are no chips.', run: () => { state.smartChips = false; go('earrings'); } },
  { tab: 'smart', id: 'Q07', t: 'Empty chips hide', d: 'A configured chip that would return nothing is not shown. Rings is pinned with an extra “For kids” chip; there are no kids’ rings, so it doesn’t appear.', dev: 'chipHas(): facet value present in the listing, or band/flag has results. Never show a chip that leads to zero results.', run: () => { SMART_PIN.rings = SMART_FY.Rings.concat([['For kids', 'shopFor', 'Kids']]); go('rings'); } },
  /* Card */
  { tab: 'card', id: 'C01', t: 'Default cards', d: 'Spec line, price, note, store line, CTA.', dev: 'Spec = karatage + metal colour + metal · stone, from the search index.', run: () => go('all') },
  { tab: 'card', id: 'C02', t: 'Hover', d: 'Hover a card: photo arrows appear, photos auto-advance, Similar button stays.', dev: 'Only on (hover: hover) devices; touch uses swipe + always-visible small arrows.', device: 'd', run: () => { go('all'); at('#grid .tile', { top: 200 }); } },
  { tab: 'card', id: 'C03', t: 'Ribbons', d: 'Solid swallowtail ribbon on the photo, one colour per meaning (gold, magenta, Mia pink, emerald, plum).', dev: 'RIBBONS in merch.js: ordered rules, first match wins, one per card. In SFCC: product attribute or price-book promo.', run: () => { state.sort = 'bestsellers'; go('all'); } },
  { tab: 'card', id: 'C21', t: 'Custom tag · long text', d: 'Free-text tag “Handcrafted in 14KT gold with natural diamonds” is over 22 characters, so it scrolls through a fixed window. On mobile “20% off on making charges” scrolls too, because it doesn’t fit.', dev: 'TAG_MAX_CHARS (custom only) · runTags() switches any overflowing tag to scrolling after layout. CSS: .rb-track loops translateX(−50%) over two copies.', run: () => { go('all'); at('[data-id="p11"]', { quiet: true, top: 200 }); } },
  { tab: 'card', id: 'C22', t: 'Offer live, tag hidden', d: 'The making-charges tag is switched off: the price and “20% off making charges” line stay, no tag on the photo.', dev: "TAGS.find(t => t.id === 'making').on = false", run: () => { TAGS.find(x => x.id === 'making').on = false; state.sort = 'discount'; go('all'); } },
  { tab: 'card', id: 'C23', t: 'Relabelled tag', d: 'Best Seller renamed to “Most Loved” in the CMS; same colour and position.', dev: "TAGS.find(t => t.id === 'bestseller').label = 'Most Loved'", run: () => { TAGS.find(x => x.id === 'bestseller').label = 'Most Loved'; state.sort = 'bestsellers'; go('all'); } },
  { tab: 'card', id: 'C04', t: 'Only 1 left', d: 'Real low stock only.', dev: 'Show only when online ATS = 1. Never in store mode.', run: () => { go('earrings'); const p = firstOf(x => x.stock === 'low'); p && at(tileOf(p)); } },
  { tab: 'card', id: 'C05', t: 'Flat offer', d: 'Strike-through price and % off.', dev: '', run: () => { state.sort = 'discount'; go('all'); const p = firstOf(x => x.offer && x.offer.type === 'flat'); p && at(tileOf(p)); } },
  { tab: 'card', id: 'C06', t: 'Making-charge offer', d: 'Struck-out pre-offer price + green “% off making charges” note.', dev: '', run: () => { state.sort = 'discount'; go('all'); const p = firstOf(x => x.offer && x.offer.type === 'making'); p && at(tileOf(p)); } },
  { tab: 'card', id: 'C07', t: 'Store-only piece', d: 'No price; “I’m interested” starts the store flow.', dev: '', run: () => { state.page = 9; go('earrings'); const p = firstOf(x => x.stock === 'store'); p && at(tileOf(p)); } },
  { tab: 'card', id: 'C08', t: 'Gift card', d: 'Price range; Choose amount.', dev: '', run: () => go('giftcards') },
  { tab: 'card', id: 'C09', t: 'Coin', d: 'Spec shows weight and purity.', dev: '', run: () => go('coins') },
  { tab: 'card', id: 'C10', t: 'Broken images', d: 'Placeholder keeps the card’s shape.', dev: 'onerror → placeholder per photo; arrows and dots stay so the slot count is honest.', run: () => { results().slice(0, 3).forEach(p => state.broken.add(p.id)); go('all'); } },
  { tab: 'card', id: 'C11', t: 'Long name', d: 'Two lines, then an ellipsis. Spec hugs the name (4 px); CTA rows stay aligned.', dev: 'line-clamp: 2, no reserved min-height (a 1-line name must not leave a blank line). Alignment comes from the tile footer: margin-top: auto.', run: () => { go('all'); const p = results().slice(0, 24).sort((a, b) => b.name.length - a.name.length)[0]; at(tileOf(p)); } },
  { tab: 'card', id: 'C14', t: 'One per row (mobile)', d: 'Bigger pictures on a phone.', dev: 'Toggle beside the count; kept for the session.', device: 'm', run: () => { state.view = 'one'; go('all'); } },
  /* Bag */
  { tab: 'bag', id: 'B01', t: 'Added · mini-bag (A)', d: 'Desktop: mini-bag under the bag icon, 6 s, pauses on hover.', dev: 'Anchored to the bag icon so it’s clear where the item went.', device: 'd', run: () => { state.variant = 'a'; go('all'); const p = firstOf(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x)); addToBag(p, { instant: true }); } },
  { tab: 'bag', id: 'B02', t: 'Added · toast (A)', d: 'Mobile: toast with thumbnail and Checkout.', dev: '', device: 'm', run: () => { state.variant = 'a'; go('all'); const p = firstOf(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x)); addToBag(p, { instant: true }); } },
  { tab: 'bag', id: 'B03', t: 'Added · sticky bar (B)', d: 'Agency variant: bar stays until dismissed.', dev: 'A/B against A. Success = PLP → checkout starts.', device: 'd', run: () => { state.variant = 'b'; go('all'); const p = firstOf(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x)); addToBag(p, { instant: true }); } },
  { tab: 'bag', id: 'B04', t: 'Sticky bar on mobile (B)', d: 'The pill lifts above the bar. Two stacked bars cost about 140 px of screen.', dev: 'The main reason A is recommended on mobile.', device: 'm', run: () => { state.variant = 'b'; go('all'); const p = firstOf(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x)); addToBag(p, { instant: true }); } },
  { tab: 'bag', id: 'B05', t: 'Already in bag', d: 'Tapping In bag explains instead of adding again.', dev: '', run: () => { go('all'); const p = firstOf(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x)); state.bag[p.id] = 1; render(); toast('Already in your bag', { tone: 'warning', action: 'View bag' }); at(tileOf(p), { quiet: true }); } },
  { tab: 'bag', id: 'B06', t: 'Ring · select size', d: 'In-stock sizes only.', dev: 'Sizes from the variation API; hide out-of-stock sizes.', run: () => { go('rings'); openSize(RING()); } },
  { tab: 'bag', id: 'B07', t: 'Ring · size selected', d: 'Button shows the price.', dev: '', run: () => { go('rings'); openSize(RING(), { size: ringSizes(RING())[1] }); } },
  { tab: 'bag', id: 'B08', t: 'Ring · one size left', d: '“Only one size left in stock.”', dev: '', run: () => { go('rings'); openSize(ALL.find(p => p.cat === 'Ring' && p.stock === 'low')); } },
  { tab: 'bag', id: 'B09', t: 'Request a size', d: 'Missing sizes become a callback lead.', dev: 'POST /leads {type: size, sku, size, name, mobile}.', run: () => { go('rings'); openSize(RING(), { mode: 'lead' }); } },
  { tab: 'bag', id: 'B10', t: 'Request a size · errors', d: 'Size, name and mobile validated inline.', dev: 'Mobile: 10 digits, starts with 6–9.', run: () => { go('rings'); openSize(RING(), { mode: 'lead', lead: { size: null, name: '', phone: '12345', errs: { size: true, name: true, phone: true } } }); } },
  { tab: 'bag', id: 'B11', t: 'Size request sent', d: 'Confirmation with what happens next.', dev: '', run: () => { go('rings'); const r = RING(), miss = RSIZES.filter(z => ringSizes(r).indexOf(z) < 0); openSize(r, { mode: 'done', lead: { size: miss[0], name: 'Priya', phone: '', errs: {} } }); } },
  { tab: 'bag', id: 'B12', t: 'Ring in bag', d: 'CTA shows the size: “In bag · 16.40 MM”.', dev: '', run: () => { const r = RING(); state.bag[r.id] = 1; state.bagSize[r.id] = ringSizes(r)[0]; go('rings'); } },
  { tab: 'bag', id: 'B13', t: 'Coin stepper', d: 'Quantity in the CTA; bin icon at 1.', dev: '', run: () => { const c = ALL.find(p => p.kind === 'coin'); state.bag[c.id] = 3; go('coins'); } },
  { tab: 'bag', id: 'B14', t: 'Coin limit', d: 'Plus disabled at 10; warning toast.', dev: 'Limit to be confirmed by business.', run: () => { const c = ALL.find(p => p.kind === 'coin'); state.bag[c.id] = MAX_MULTI; go('coins'); toast('That’s the maximum of ' + MAX_MULTI + ' per order', { tone: 'warning' }); } },
  { tab: 'bag', id: 'B15', t: 'Gift card amount', d: 'Presets, custom amount, quantity.', dev: '', run: () => { go('giftcards'); openGift(ALL.find(p => p.kind === 'giftcard')); } },
  { tab: 'bag', id: 'B16', t: 'Gift card · invalid', d: 'Custom amount out of range.', dev: '₹1,000 to ₹1,00,000.', run: () => { go('giftcards'); openGift(ALL.find(p => p.kind === 'giftcard'), { custom: '500' }); } },
  { tab: 'bag', id: 'B17', t: 'Add to bag fails', d: 'CTA unchanged; warning toast with Retry.', dev: 'Retry re-sends the same request; no duplicate lines.', run: () => { state.atcFail = true; go('all'); const p = firstOf(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x)); addToBag(p, { instant: true }); } },
  /* Wishlist */
  { tab: 'wish', id: 'W01', t: 'Saved', d: 'Filled heart, toast with View.', dev: '', run: () => { go('all'); toggleWish(results()[0]); } },
  { tab: 'wish', id: 'W02', t: 'Removed · Undo', d: 'Red toast with Undo.', dev: '', run: () => { const p = ALL.filter(SCEN.all.base)[0]; state.wish.add(p.id); go('all'); toggleWish(p); } },
  { tab: 'wish', id: 'W03', t: 'Logged out', d: 'Log in to save; the tapped piece is saved after login.', dev: 'Keep the pending sku through the login redirect.', run: () => { state.loggedIn = false; go('all'); openLogin(results()[0].id); } },
  { tab: 'wish', id: 'W04', t: 'Several saved', d: 'Hearts filled on each saved card; header icon unchanged, as live.', dev: 'Header matches the live site, which shows no wishlist count.', run: () => { results().slice(0, 4); ALL.filter(SCEN.all.base).slice(0, 3).forEach(p => state.wish.add(p.id)); go('all'); } },
  /* Shop by store */
  { tab: 'store', id: 'O01', t: 'Entry points', d: '“Shop by store” beside the title and Stores in the header.', dev: '', run: () => { go('all'); at('#store-ctx'); } },
  { tab: 'store', id: 'O02', t: 'Store search · loading', d: 'Skeleton rows while GET /stores loads.', dev: 'Cache the store master for the session.', run: () => { go('all'); openStoreSearch('', { hold: true }); } },
  { tab: 'store', id: 'O03', t: 'Store search', d: 'Recent + near you.', dev: '', run: () => { state.storesLoaded = true; go('all'); openStoreSearch(); } },
  { tab: 'store', id: 'O04', t: 'No location', d: '“Use my current location” first.', dev: 'Ask for geolocation only on tap.', run: () => { state.storesLoaded = true; state.loc = null; go('all'); openStoreSearch(); } },
  { tab: 'store', id: 'O05', t: 'Search · city', d: '“Beng” groups stores by city.', dev: '', run: () => { state.storesLoaded = true; go('all'); openStoreSearch('Beng'); } },
  { tab: 'store', id: 'O06', t: 'Search · state', d: '“Maha” groups by state.', dev: '', run: () => { state.storesLoaded = true; go('all'); openStoreSearch('Maha'); } },
  { tab: 'store', id: 'O07', t: 'Search · pincode', d: '“560038” exact, then close by.', dev: '', run: () => { state.storesLoaded = true; go('all'); openStoreSearch('560038'); } },
  { tab: 'store', id: 'O08', t: 'Search · store name', d: '“phoenix”.', dev: '', run: () => { state.storesLoaded = true; go('all'); openStoreSearch('phoenix'); } },
  { tab: 'store', id: 'O09', t: 'Search · no match', d: 'Plain message and city suggestions.', dev: '', run: () => { state.storesLoaded = true; go('all'); openStoreSearch('Shimla'); } },
  { tab: 'store', id: 'O10', t: 'Unserved pincode', d: '“No Mia store at 799001 yet.”', dev: '', run: () => { state.storesLoaded = true; go('all'); openStoreSearch('799001'); } },
  { tab: 'store', id: 'O11', t: 'Opening a store', d: 'Skeleton and “Loading store stock…”.', dev: 'GET /plp?storeId=', run: () => { go('all'); enterStore('s01', { hold: true }); } },
  { tab: 'store', id: 'O12', t: 'Browsing a store', d: 'Title names the store; tile lines show shelf stock.', dev: '', run: () => { state.store = 's01'; go('all'); } },
  { tab: 'store', id: 'O13', t: 'Store · filtered', d: 'Filters work on store stock; counts are the store’s.', dev: '', run: () => { state.store = 's01'; state.f.cat.add('Earrings'); go('all'); } },
  { tab: 'store', id: 'O14', t: 'Store · empty category', d: 'Nothing in this category at this store; try another or shop online.', dev: '', run: () => { let hit = null; ['coins', 'rings', 'silver', 'earrings'].some(sc => STORES.some(s => { if (!ALL.filter(SCEN[sc].base).some(p => stockAt(p, s.id))) { hit = [sc, s.id]; return true; } return false; })); state.store = hit ? hit[1] : 's01'; go(hit ? hit[0] : 'coins'); } },
  { tab: 'store', id: 'O15', t: 'Store · failed to load', d: 'Try again or shop online.', dev: '', run: () => { state.store = 's01'; state.storeError = true; go('all'); } },
  /* Product in store */
  { tab: 'pstore', id: 'P01', t: 'Store lines on tiles', d: 'Pink = only in stores; grey = online and in stores.', dev: '', run: () => { state.page = 9; go('earrings'); const p = firstOf(x => x.stock === 'store'); p && at(tileOf(p)); } },
  { tab: 'pstore', id: 'P02', t: 'Details · prefilled', d: 'Logged in: name and mobile from the profile, pincode from location.', dev: '', run: () => { go('all'); openProductStores(results()[0]); } },
  { tab: 'pstore', id: 'P03', t: 'Details · empty', d: 'Logged out, no location.', dev: '', run: () => { state.loggedIn = false; state.loc = null; go('all'); openProductStores(results()[0]); } },
  { tab: 'pstore', id: 'P04', t: 'Details · errors', d: 'Name, mobile and pincode validated inline.', dev: 'Pincode: 6 digits, doesn’t start with 0.', run: () => { go('all'); openProductStores(results()[0], { data: { name: '', phone: '12345', pin: '0400', errs: { name: true, phone: true, pin: true } } }); } },
  { tab: 'pstore', id: 'P05', t: 'I’m interested', d: 'Store-only piece; same flow, callback promised.', dev: '', run: () => { state.page = 9; go('earrings'); openProductStores(firstOf(p => p.stock === 'store')); } },
  { tab: 'pstore', id: 'P06', t: 'Checking stores', d: 'POST /store-availability in flight.', dev: '', run: () => { CONTACT(); go('all'); checkStores(results()[0], { hold: true }); } },
  { tab: 'pstore', id: 'P07', t: 'Stores near you', d: 'Lead saved, stock per store, call and directions.', dev: '', run: () => { CONTACT(); go('all'); const p = firstOf(x => x.kind === 'fine' && storesWith(x, true).length > 1); state.checked[p.id] = { near: storesWith(p, true), far: [] }; openOverlay('', {}); showStores(p); } },
  { tab: 'pstore', id: 'P08', t: 'Not near you', d: 'Other cities + Bring it near me.', dev: 'POST /store-transfers.', run: () => { state.loc = { pin: '700020', label: 'Kolkata' }; state.contact = { name: 'Priya Sharma', phone: '98450 12345', pin: '700020' }; go('all'); const p = firstOf(x => x.kind === 'fine' && !storesWith(x, true).length && storesWith(x, false).length); state.checked[p.id] = { near: [], far: storesWith(p, false) }; openOverlay('', {}); showStores(p); } },
  { tab: 'pstore', id: 'P09', t: 'Not in any store', d: 'Lead still captured; buy online.', dev: '', run: () => { CONTACT(); go('all'); const p = results()[0]; state.checked[p.id] = { near: [], far: [] }; openOverlay('', {}); showStores(p); } },
  { tab: 'pstore', id: 'P10', t: 'Store API failed', d: 'Lead saved; Try again for stock.', dev: '', run: () => { CONTACT(); go('all'); const p = results()[0]; state.checked[p.id] = { error: true }; openOverlay('', {}); showStores(p); } },
  { tab: 'pstore', id: 'P11', t: 'Repeat check', d: 'Details remembered; straight to results.', dev: '', run: () => { CONTACT(); go('all'); checkStores(results()[1]); } },
  { tab: 'pstore', id: 'P12', t: 'Book a visit', d: 'Store and time only (contact known).', dev: 'POST /store-visits.', run: () => { CONTACT(); go('all'); const p = firstOf(x => x.kind === 'fine' && storesWith(x, true).length > 1); state.checked[p.id] = { near: storesWith(p, true), far: [] }; openLead('visit-p', p.id); } },
  { tab: 'pstore', id: 'P13', t: 'Visit booked', d: 'Confirmation.', dev: '', run: () => { CONTACT(); go('all'); const p = firstOf(x => x.kind === 'fine' && storesWith(x, true).length > 1); state.checked[p.id] = { near: storesWith(p, true), far: [] }; state.storeLeads[p.id] = storesWith(p, true)[0].id; openLead('visit-p', p.id); leadDone('visit-p', sheetCtx.data); refreshTile(p.id); } },
  { tab: 'pstore', id: 'P14', t: 'Tiles after checking', d: '“In 3 stores near you” is cached on the tile.', dev: 'Cache results per sku for the session.', run: () => { CONTACT(); ALL.filter(SCEN.all.base).slice(0, 4).forEach(p => { state.checked[p.id] = { near: storesWith(p, true), far: storesWith(p, false) }; }); go('all'); } },
  { tab: 'pstore', id: 'P15', t: 'Visit booked on tile', d: 'Green line names the store.', dev: '', run: () => { const p = ALL.filter(SCEN.all.base)[0]; state.storeLeads[p.id] = 's01'; go('all'); } },
  /* Section breakers */
].concat(MODULES.map((m, i) => ({ tab: PERSO_MODULES.indexOf(m) > -1 ? 'perso' : 'mods', id: m.code, t: m.name, d: 'Goal: ' + m.goal + '. Forced into the first slot (row 2).', dev: 'Eligibility: ' + {
  budget: 'no price filter and the category has a price spread. Hidden when filtered.', set: 'a matching pair exists in the catalogue; not in store mode.', exchange: 'category has gold.', expert: 'always (lowest priority).', recent: 'at least 2 recently viewed; not in store mode. Hidden when filtered.', gift: 'not Coins or Gift Cards. Hidden when filtered.', offer: 'the listing has offer designs. Jumps to the first slot once an offer design is in the bag.',
  resume: 'returning shopper with saved filters for THIS listing that still return designs; not dismissed this visit. Hidden when filtered.', wishnews: 'logged in and a saved piece is now on offer, dropped in price or down to 1 left. Max 3, in that order.', picked: '3+ viewed products → most-viewed category, then karat, then nearest typical price; excludes viewed and in-bag. Hidden when filtered.', insize: 'a ring size is known (last size picked) on All Jewellery or Rings and no size filter is on; 3+ rings in stock in that size.', newsince: 'returning shopper (last visit known) and 2+ New designs since then, in their top category when possible. Hidden when filtered.'
}[m.id], run: () => { state.forceModule = m.id; if (m.id === 'offer') { const a = ALL.find(p => isOfferItem(p) && !needsSize(p)); state.bag[a.id] = 1; } go(m.id === 'insize' ? 'rings' : 'all'); at('#grid [data-mod="' + m.id + '"]', { quiet: true, top: 160 }); } }))).concat([
  { tab: 'mods', id: 'S20', t: 'Filtered: fewer modules', d: 'With a filter on, Budget, Recently viewed, Gifting and the browsing-based breakers step aside.', dev: '', run: () => { state.f.karat.add('14'); go('all'); at('#grid .mod', { quiet: true, top: 160 }); } },
  { tab: 'mods', id: 'S25', t: 'All breakers off', d: 'Section breakers switched off for this listing: only products (and eSpots, if on).', dev: 'state.showBreakers = false → eligibleModules() = []. CMS flag per listing.', run: () => { state.showBreakers = false; go('all'); } },
  { tab: 'merch', id: 'E09', t: 'All eSpots off', d: 'Top banner and grid eSpots switched off: the page starts with the trust strip and products fill every slot.', dev: 'state.showEspots = false → espotsOn() false; #espot-top hidden. CMS flag per listing.', run: () => { state.showEspots = false; go('all'); } },
  { tab: 'mods', id: 'S21', t: 'Default look (CMS)', d: 'Each breaker on its own surface colour; Gold exchange with its art photo beside the copy.', dev: 'BREAKER_CMS[id] = {title, sub, cta, bg, bgImage, accent, img}. bg → --mod-bg, accent → --mod-accent (subheading).', run: () => { state.forceModule = 'exchange'; go('all'); at('[data-mod="exchange"]', { quiet: true, top: 160 }); } },
  { tab: 'mods', id: 'S22', t: 'Background image', d: 'Gifting with a soft blush background image instead of a flat colour; text and chips sit on top.', dev: "BREAKER_CMS.gift.bgImage = { d, m } → --mod-img / --mod-img-m (background-size: cover). Colour stays underneath.", run: () => { BREAKER_OVERRIDE.gift = { bgImage: 'assets/breaker-bg-sample.jpg' }; state.forceModule = 'gift'; go('all'); at('[data-mod="gift"]', { quiet: true, top: 160 }); } },
  /* Offer · making charges */
  { tab: 'offer', id: 'T01', t: 'Tiles: On offer', d: 'Eligible designs carry the magenta “On Offer” ribbon only; no offer line on the tile.', dev: 'OFFER.eligible (promotion engine). Ribbon priority: On offer first.', run: () => go('earrings') },
  { tab: 'offer', id: 'T02', t: 'Breaker · nothing yet', d: 'Unlock Savings · Next Offer 50% Off on making charges · bar at 0 · Cart Value ₹0 · Unlock Discounts / Add 1 more item to unlock 50% Off (live copy).', dev: 'offerCount() = 0.', run: () => { state.forceModule = 'offer'; go('all'); at('#grid [data-mod="offer"]', { quiet: true, top: 160 }); } },
  { tab: 'offer', id: 'T03', t: 'Breaker · 1 in bag (50%)', d: 'Active Discount 50% off on making charges · Next Offer 100% · bar half · You’re Saving ₹x · Add 1 more item to unlock 100% Off.', dev: 'Breaker moves to the first slot once an offer design is in the bag (prio 1).', run: () => { const a = ALL.find(p => isOfferItem(p) && !needsSize(p)); state.bag[a.id] = 1; go('all'); at('#grid [data-mod="offer"]', { quiet: true, top: 160 }); } },
  { tab: 'offer', id: 'T04', t: 'Breaker · 2 in bag (100%)', d: 'Active Discount 100% off on making charges · “Maximum Discount Unlocked” · full bar · You’re Saving ₹x.', dev: '2+ items, quantity counts.', run: () => { ALL.filter(p => isOfferItem(p) && !needsSize(p)).slice(0, 2).forEach(p => { state.bag[p.id] = 1; }); go('all'); at('#grid [data-mod="offer"]', { quiet: true, top: 160 }); } },
  { tab: 'offer', id: 'T05', t: 'Added: mini-bag progress', d: 'Adding an offer design shows the offer progress inside the mini-bag.', dev: 'Desktop mini-bag line; mobile toast sub-line.', device: 'd', run: () => { go('all'); addToBag(ALL.find(p => isOfferItem(p) && !needsSize(p)), { instant: true }); } },
  { tab: 'offer', id: 'T06', t: 'Added: mobile toast', d: 'Toast sub-line: “50% off on making charges · Add 1 more item to unlock 100% Off”, action Go to Cart.', dev: '', device: 'm', run: () => { go('all'); addToBag(ALL.find(p => isOfferItem(p) && !needsSize(p)), { instant: true }); } },
  { tab: 'offer', id: 'T07', t: 'View Details', d: 'Tier table as on the live cart: No. of items · Off on making charges (1 item 50%, 2 items+ 100%), Explore Applicable Products.', dev: 'openOfferInfo()', run: () => { const a = ALL.find(p => isOfferItem(p) && !needsSize(p)); state.bag[a.id] = 1; go('all'); openOfferInfo(); } },
  { tab: 'offer', id: 'T08', t: 'Explore Applicable Products', d: 'Filters the listing to offer designs; “On offer” chip in the applied row, URL ?onoffer=1.', dev: 'Same refinement as the live “Best Sellers: On offer” value.', run: () => { state.f.onOffer = true; go('all'); } },
  { tab: 'offer', id: 'T09', t: 'Not eligible added', d: 'Silver piece added: no offer line, breaker unchanged.', dev: 'Only eligible items count (live: “Cart Value for Discount Applicable Products”).', device: 'd', run: () => { go('all'); addToBag(ALL.find(p => p.kind === 'fine' && p.metal === 'Silver' && p.stock !== 'store'), { instant: true }); } },
  /* Personalisation */
  { tab: 'perso', id: 'Z01', t: 'Returning shopper (default)', d: 'Pick up where you left off at row 2, then wishlist nudges, picked for you, new since last visit.', dev: 'Order by prio: offer-in-bag 1 · resume 5 · wishlist 10 · picked 15 · size 20 · new 25 · recent 30 · offer 35 · budget 40 …', run: () => { go('all'); at('#grid .mod', { quiet: true, top: 160 }); } },
  { tab: 'perso', id: 'Z02', t: 'New shopper', d: 'No history: only generic breakers (budget, set, offer, exchange, gifting, expert).', dev: 'Toggle “Returning shopper” off in Context.', run: () => { state.returningOn = false; state.recent = []; persoSeed(false); state.wish.clear(); go('all'); at('#grid .mod', { quiet: true, top: 160 }); } },
  { tab: 'perso', id: 'Z03', t: 'Resume applied', d: 'One tap re-applies last visit’s filters; the breaker disappears (filters on).', dev: 'Write the same refinements and URL as the rail.', run: () => { if (!state.returningOn) { state.returningOn = true; state.recent = RECENT_SAMPLE(); persoSeed(true); } go('all'); state.f = lfToF(lastFilters() || {}); go('all'); } },
  { tab: 'perso', id: 'Z04', t: 'Resume dismissed', d: '“Not now” hides it for this visit; the next breaker moves up.', dev: 'Session flag; never show twice in a visit.', run: () => { state.persoDismissed = true; go('all'); at('#grid .mod', { quiet: true, top: 160 }); } },
  { tab: 'perso', id: 'Z05', t: 'Wishlist nudge · logged out', d: 'Not shown: wishlist needs login.', dev: '', run: () => { state.loggedIn = false; state.forceModule = 'wishnews'; go('all'); } },
  { tab: 'perso', id: 'Z06', t: 'Ring size · all rings', d: '“See all rings in size …” opens Rings filtered to that size.', dev: 'rsize refinement; a ring matches if that size is in stock.', run: () => { state.scen = 'rings'; state.f.rsize.add(state.perso.ringSize); go('rings'); } },
  { tab: 'perso', id: 'Z07', t: 'Mobile', d: 'Same breakers at 2 columns; fixed-width cards, names truncate.', dev: '', device: 'm', run: () => { go('all'); at('#grid .mod', { quiet: true, top: 120 }); } },
  /* Visual search */
  { tab: 'visual', id: 'V01', t: 'Similar designs (from a tile)', d: 'Image-search icon on a card: panel opens with that product and 3-up best matches.', dev: 'openVisual({ product }). POST /visual-search { sku }.', device: 'd', run: () => { go('all'); openSimilar(results()[1]); } },
  { tab: 'visual', id: 'V02', t: 'Searching', d: 'Match frame with a soft scan line; skeleton cards.', dev: 'Show within 100 ms; keep the photo visible.', device: 'd', run: () => { go('all'); openSimilar(results()[1], { hold: true }); } },
  { tab: 'visual', id: 'V03', t: 'Search by photo (header camera)', d: 'Upload state: drop zone, formats + 5 MB, tips, sample photos.', dev: 'openVisual(). Accept image/*; desktop drag and drop.', device: 'd', run: () => { go('all'); openVisual(); } },
  { tab: 'visual', id: 'V04', t: 'Photo results', d: 'A sample photo searched: framed area and best matches.', dev: 'Uploaded photo → object URL preview; API returns category + SKUs.', device: 'd', run: () => { go('all'); openVisual({ photo: { url: ALL[8].imgs[1] || ALL[8].imgs[0], name: 'IMG_2041.jpg' } }); } },
  { tab: 'visual', id: 'V05', t: 'Photo too big', d: 'A 7.2 MB file is refused before upload with the size and the limit.', dev: 'Check file.size client-side; never send.', device: 'd', run: () => { go('all'); openVisual(); sheetCtx.err = 'That photo is 7.2 MB. Use one under 5 MB.'; drawVisual(); } },
  { tab: 'visual', id: 'V06', t: 'Not a photo', d: 'A PDF is refused: “Use JPG, PNG or HEIC.”', dev: 'Check file.type against image/jpeg|png|webp|heic.', device: 'd', run: () => { go('all'); openVisual(); sheetCtx.err = 'That file isn’t a photo. Use JPG, PNG or HEIC.'; drawVisual(); } },
  { tab: 'visual', id: 'V07', t: 'No match', d: 'Tips, Try another photo, Ask a Mia expert.', dev: 'API returns 0 results or low confidence.', device: 'd', run: () => { go('all'); openVisual({ photo: { url: ALL[30].imgs[0], name: 'blurry.jpg' }, none: true }); } },
  { tab: 'visual', id: 'V08', t: 'Search failed', d: 'Try again; the photo stays.', dev: 'Timeout 8 s → failed state.', device: 'd', run: () => { go('all'); openVisual({ photo: { url: ALL[8].imgs[0], name: 'IMG_2041.jpg' }, fail: true }); } },
  { tab: 'visual', id: 'V09', t: 'Add to bag from results', d: 'First match added: card turns “In bag”, panel stays.', dev: 'Same add rules as the grid (ring size, already in bag).', device: 'd', run: () => { go('all'); openSimilar(results()[1]); setTimeout(() => { if (sheetCtx && sheetCtx.results) addToBag(BYID[sheetCtx.results[0]], { instant: true }); }, API_MS() + 500); } },
  { tab: 'visual', id: 'V10', t: 'Tablet', d: 'Photo strip on top, 3 matches across.', dev: '', device: 't', run: () => { go('all'); openSimilar(results()[1]); } },
  { tab: 'visual', id: 'V11', t: 'Mobile · similar', d: 'Full-height sheet, photo strip, 2 across, equal cards.', dev: '', device: 'm', run: () => { go('all'); openSimilar(results()[1]); } },
  { tab: 'visual', id: 'V12', t: 'Mobile · search by photo', d: 'Upload photo + Take a photo (camera).', dev: '<input type=file accept=image/* capture=environment>', device: 'm', run: () => { go('all'); openVisual(); } },
  { tab: 'visual', id: 'V13', t: 'Several pieces in a photo', d: 'Earrings framed; white dots mark the necklace and ring. Tap a dot to search that piece.', dev: 'API returns regions [{x,y,w,h,category}]; the first (most confident) is pre-selected.', device: 'd', run: () => { go('all'); openVisual({ photo: { url: ALL[8].imgs[1] || ALL[8].imgs[0], name: 'look.jpg' } }); } },
  { tab: 'visual', id: 'V14', t: 'Area moved and resized', d: 'Frame dragged to the top-left and made smaller: results refresh for that area only.', dev: 'Send crop {x,y,w,h} in % with the image (or crop client-side). Re-search on pointer release, debounced 280 ms.', device: 'd', run: () => { go('all'); openVisual({ photo: { url: ALL[8].imgs[1] || ALL[8].imgs[0], name: 'look.jpg' }, hold: true }); sheetCtx.box = { x: 10, y: 8, w: 40, h: 36 }; vsRun(); } },
  { tab: 'visual', id: 'V15', t: 'Mobile · adjust area', d: 'Adjust area opens the photo big so the frame is easy to drag with a thumb; Done collapses it.', dev: 'Small photo strip is not interactive; edit mode enlarges it (touch-action: none on the photo).', device: 'm', run: () => { go('all'); openVisual({ photo: { url: ALL[8].imgs[1] || ALL[8].imgs[0], name: 'look.jpg' } }); sheetCtx.edit = true; drawVisual(); } },
  { tab: 'visual', id: 'V16', t: 'Similar designs · area', d: 'From a tile, the frame covers the piece; tighten it to focus on one motif.', dev: 'Same frame on product images; spots only when the API finds more than one piece.', device: 'd', run: () => { go('all'); openSimilar(results()[1]); } },
  /* Smart filters (new) */
  { tab: 'smart', id: 'Q12', t: 'Remove with ×', d: 'Two chips on; the × on each removes just that filter.', dev: 'aria-label “Remove 18 KT”. Same as removing it in the rail or applied row.', run: () => { state.f.karat.add('18'); state.f.type.add('Gold Jewellery'); go('rings'); } },
  { tab: 'smart', id: 'Q13', t: 'No “In store only” chip', d: 'Store-only is under 5% of filtering users on every page (highest: Mangalsutra 4.8%), so it lives first in the rail’s Availability group, not in the chip row.', dev: 'Flag storeOnly; turns off “Exclude Out Of Stock”. Add as a chip only via SMART_PIN (store campaigns).', run: () => { state.f.storeOnly = true; go('earrings'); } },
  { tab: 'smart', id: 'Q14', t: 'Silver page chips', d: 'For men (23.9%) · Bracelets · Earrings · Chains · Rings · Bangles · Earrings & Necklace Set · Necklaces. Category-led: 13 values clear 5%, the top 8 are kept; Anklets, Pendants, Kada… stay in the rail.', dev: "SMART_FY['Silver Jewellery']", run: () => go('silver') },
  { tab: 'smart', id: 'Q15', t: 'No smart filters (Coins, Gift Cards)', d: 'Coins and Gift Cards have no FY filter data, so the row stays empty: desktop shows Filters + Sort, mobile drops the strip.', dev: 'No SMART_FY entry → chipList() empty. Add one once the page has ≥1,000 filtering users.', run: () => go('coins') },
  { tab: 'smart', id: 'Q16', t: 'Smart filters · All Jewellery', d: '18 KT · Plain gold · Diamond · Earrings · Rings · Gold · Necklaces · 14 KT. Only 22 filtering users here, so the row is borrowed: 5 materials that pass 5% on 9–11 of the other 12 pages, plus the 3 categories most used on mixed listings (Collections, Gifting).', dev: "SMART_FY['All Jewellery'] (derived; replace with its own data once it has ≥1,000 filtering users)", run: () => go('all') },
  /* Product photos */
  { tab: 'media', id: 'G01', t: 'Four photos', d: 'Dots show 4 photos on every card; first photo shown.', dev: 'p.imgs.slice(0, 4)', run: () => go('all') },
  { tab: 'media', id: 'G02', t: 'Arrows on hover', d: 'Hover any card photo: arrows fade in and photos start to auto-advance.', dev: 'pointerover (mouse only) → 0.8 s → step, then every 1.8 s.', device: 'd', run: () => { go('all'); at('#grid .tile', { top: 200 }); } },
  { tab: 'media', id: 'G03', t: 'Second photo', d: 'Next arrow pressed once on the first cards.', dev: 'stepSlides(slides, +1): scrollTo next snap point.', run: () => { go('all'); setTimeout(() => $$('#grid .tile .slides').slice(0, 4).forEach(s => stepSlides(s, 1)), 120); } },
  { tab: 'media', id: 'G04', t: 'Wrap around', d: 'On the 4th photo, Next goes back to the 1st.', dev: '(i + dir + n) % n', run: () => { go('all'); setTimeout(() => $$('#grid .tile .slides').slice(0, 4).forEach(s => stepSlides(s, -1)), 120); } },
  { tab: 'media', id: 'G05', t: 'Touch: always-visible arrows', d: 'Small, quieter arrows on every card; swipe still works. No autoplay.', dev: '@media (hover: none)', device: 'm', run: () => go('all') },
  { tab: 'media', id: 'G06', t: 'Fewer than 4 photos', d: 'Cards with 2–3 photos show that many dots; 1 photo = no arrows, no dots.', dev: 'Arrows render only when imgs.length > 1.', run: () => { go('all'); const p = results().find(x => x.imgs.length < 4); if (p) at(tileOf(p), { top: 200 }); } },
  { tab: 'media', id: 'G07', t: 'One per row (mobile)', d: 'Big photos with the same arrows and dots.', dev: '', device: 'm', run: () => { state.view = 'one'; go('all'); } },
  { tab: 'media', id: 'G08', t: 'Broken photos', d: 'Placeholder keeps the shape; arrows still step through the slots.', dev: 'onerror → placeholder per slide.', run: () => { results().slice(0, 3).forEach(p => state.broken.add(p.id)); go('all'); } },
  { tab: 'media', id: 'G09', t: 'Mobile · swipe hint', d: 'No arrows on mobile, dots only. The first tile with more photos glides left to show a slice of the next photo and back (twice) with a “Swipe for more” chip; once per session.', dev: 'swipeHint() after each grid render: IntersectionObserver (60%) → WAAPI on the slides, 1.3 s × 2. Touch cancels at once. Flag in sessionStorage (mia-swipe-hint). Reduced motion: chip only.', device: 'm', run: () => { try { sessionStorage.removeItem('mia-swipe-hint'); } catch (e) { } go('all'); } },
  /* Frequently bought together */
  { tab: 'fbt', id: 'F01', t: 'Opens under the row', d: 'Earrings added: panel opens below that row with 8 suggestions; notch points at the product.', dev: 'placeFbt(): after the last grid item that starts on the same row.', device: 'd', run: () => { go('all'); const p = results()[1]; addToBag(p, { instant: true }); } },
  { tab: 'fbt', id: 'F02', t: 'Mobile', d: 'Full-width panel under the 2-tile row; swipe the cards. Toast still confirms the add.', dev: 'Arrows hidden on mobile.', device: 'm', run: () => { go('all'); addToBag(results()[1], { instant: true }); } },
  { tab: 'fbt', id: 'F03', t: 'Tablet', d: 'Panel under a 3-tile row.', dev: '', device: 't', run: () => { go('all'); addToBag(results()[1], { instant: true }); } },
  { tab: 'fbt', id: 'F04', t: 'Added from the panel', d: 'First suggestion added: its button turns the same solid pink “In bag” as the grid; panel stays open.', dev: 'fbtAfterAdd: product already in the open list → refreshFbt().', device: 'd', run: () => { go('all'); const p = results()[1]; addToBag(p, { instant: true }); setTimeout(() => addToBag(BYID[state.fbtList[0]], { instant: true }), 60); } },
  { tab: 'fbt', id: 'F05', t: 'Last column', d: 'Product in the last column: notch moves to the right, panel still under the row.', dev: '--nx = tile centre − panel left.', device: 'd', run: () => { go('all'); addToBag(results().filter(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x))[gridCols() - 1], { instant: true }); } },
  { tab: 'fbt', id: 'F06', t: 'Ring from the panel', d: 'A ring suggestion needs a size first: size sheet opens.', dev: 'fbt-add → onAdd(): same rules as the grid CTA.', device: 'd', run: () => { go('rings'); const r = results().find(x => x.kind === 'fine' && x.stock === 'in'); state.bag[r.id] = 1; fbtAfterAdd(r); const s = BYID[(state.fbtList || []).find(id => needsSize(BYID[id]))]; if (s) setTimeout(() => onAdd(s), 80); } },
  { tab: 'fbt', id: 'F07', t: 'Another product added', d: 'Adding a different product from the grid moves the panel to that product’s row.', dev: 'One panel at a time.', device: 'd', run: () => { go('all'); addToBag(results()[0], { instant: true }); setTimeout(() => addToBag(results()[7], { instant: true }), 80); } },
  { tab: 'fbt', id: 'F08', t: 'No panel: coins', d: 'Coins and gift cards don’t get suggestions; only the normal add confirmation.', dev: 'fbtFor() returns [] for non-fine; FBT_MIN = 2.', run: () => { go('coins'); addToBag(results()[0], { instant: true }); } },
  { tab: 'fbt', id: 'F09', t: 'Store mode', d: 'Suggestions only from the store’s own stock.', dev: 'stockAt(x, store) > 0.', device: 'd', run: () => { state.store = 's01'; go('all'); addToBag(results().find(x => x.kind === 'fine' && !needsSize(x)), { instant: true }); } },
  { tab: 'fbt', id: 'F10', t: 'Add failed', d: 'No panel when the add fails; warning toast with Retry.', dev: 'fbtAfterAdd runs only after a successful add.', run: () => { state.atcFail = true; go('all'); addToBag(results()[1], { instant: true }); } },
  /* Grid layout engine */
  { tab: 'layout', id: 'K01', t: 'Mobile · 2 columns', d: 'Modules on rows; 1×1 eSpot beside a product; 2×2 fills the row at two tile heights.', dev: "planGrid(total, breakers, 2, 'm')", device: 'm', run: () => { go('all'); at('[data-espot=\"es-festive\"]', { quiet: true, top: 160 }); } },
  { tab: 'layout', id: 'K02', t: 'Mobile · list view', d: 'One column: every breaker becomes full width, one row.', dev: 'cols = 1', device: 'm', run: () => { state.view = 'one'; go('all'); at('[data-espot=\"es-9kt\"]', { quiet: true, top: 160 }); } },
  { tab: 'layout', id: 'K03', t: 'Tablet · 3 columns', d: '2×2 eSpot beside one product column.', dev: "size key 't'", device: 't', run: () => { go('all'); at('[data-espot=\"es-9kt\"]', { quiet: true, top: 160 }); } },
  { tab: 'layout', id: 'K04', t: 'Desktop · filters open', d: '3 columns: 2×2 eSpot with one product column beside it.', dev: "size key 'd', cols 3", device: 'd', run: () => { go('all'); at('[data-espot=\"es-9kt\"]', { quiet: true, top: 160 }); } },
  { tab: 'layout', id: 'K05', t: 'Desktop · filters hidden', d: '4 columns: the plan is recalculated; 2×2 with two columns beside it.', dev: 'Re-plan on rail toggle.', device: 'd', run: () => { state.rail = false; go('all'); at('[data-espot=\"es-9kt\"]', { quiet: true, top: 160 }); } },
  { tab: 'layout', id: 'K06', t: 'Snapped forward', d: 'The 1×1 eSpot asked for “before product 6” but waits one product for spacing (mobile).', dev: 'Notes from planGrid(): “snapped 1 product later”.', device: 'm', run: () => { go('all'); at('[data-espot=\"es-festive\"]', { quiet: true, top: 160 }); } },
  { tab: 'layout', id: 'K07', t: 'Filters applied', d: '2 filters: eSpots step aside, modules that need the unfiltered list too.', dev: 'espotsOn(): not in store mode and < 2 filters.', run: () => { state.f.karat.add('14'); state.f.type.add('Diamond Jewellery'); go('all'); at('#grid .mod', { quiet: true, top: 160 }); } },
  { tab: 'layout', id: 'K08', t: 'After Load more', d: 'Second batch appended: nothing above moved; the full-row eSpot lands in batch 2.', dev: 'Plan on the full result count; emit only items of the new batch.', device: 'd', run: () => { state.page = 2; go('all'); at('.espot.es-full', { quiet: true, top: 180 }); } },
  /* Exit intent */
  { tab: 'exit', id: 'X01', t: 'Shown', d: 'Three paths, product image from best sellers.', dev: '', device: 'd', run: () => { go('all'); openExit(true); } },
  { tab: 'exit', id: 'X02', t: 'Path: expert callback', d: 'Lead form in the same dialog size.', dev: 'POST /leads {type: exit-expert}.', device: 'd', run: () => { state.loggedIn = false; go('all'); openLead('expert'); } },
  { tab: 'exit', id: 'X03', t: 'Live trigger (armed)', d: 'Timer already past 30 s: move the mouse out through the top of the page.', dev: 'mouseout with no relatedTarget and clientY ≤ 4.', device: 'd', run: () => { go('all'); state.armedAt = Date.now() - 31000; toast('Armed: move your mouse out of the top of the page', { tone: 'info', icon: 'mouse' }); } },
  { tab: 'exit', id: 'X04', t: 'Suppressed: item in bag', d: 'Shoppers who added something never see it.', dev: 'Also suppressed after a save, a store check or any lead.', device: 'd', run: () => { go('all'); const p = firstOf(x => x.kind === 'fine' && x.stock !== 'store' && !needsSize(x)); state.bag[p.id] = 1; state.armedAt = Date.now() - 31000; render(); toast('Armed, but suppressed: there’s an item in the bag', { tone: 'warning' }); } },
  { tab: 'exit', id: 'X05', t: 'Suppressed: mobile', d: 'No exit intent on touch devices.', dev: 'Don’t use back-button or tab-switch triggers.', device: 'm', run: () => { go('all'); state.armedAt = Date.now() - 31000; toast('No exit intent on mobile', { tone: 'info' }); } },
  /* eSpots & trust */
  { tab: 'merch', id: 'E01', t: 'Top eSpot', d: 'Finished banner artwork above the trust strip.', dev: 'Content slot plp-top: finished strip artwork only (text in the image), <picture> with desktop 2752×400 and mobile 1074×450. Rule: first product row images must be fully in the first viewport. Height = natural ratio, capped at max(140px, 100svh − 664px) desktop / max(118px, 100svh − 520px) mobile, object-fit: cover centre. Creative brief: keep text, logo and legal copy in the middle 60% of the height (it may be cropped top/bottom on short screens).', run: () => { go('all'); } },
  { tab: 'merch', id: 'E02', t: '1×1 eSpot', d: 'Sits in the grid like a product, before product 6 (snaps if spacing needs it).', dev: "ESPOTS[{anchor: 5, size: '1x1'}]", run: () => { go('all'); at('[data-espot="es-festive"]', { quiet: true, top: 180 }); } },
  { tab: 'merch', id: 'E03', t: '2×2 eSpot', d: 'Before product 16: the live 9kt hero (portrait, with its own Shop now) as a 2×2 block; products beside it on tablet and desktop.', dev: "ESPOTS[{anchor: 15, size: '2x2'}]. On mobile it fills the row (solo) and takes two tile-rows of height.", run: () => { go('all'); at('[data-espot="es-9kt"]', { quiet: true, top: 180 }); } },
  { tab: 'merch', id: 'E04', t: 'Full-row eSpot', d: 'The live Hornbill hero as a full-width banner before product 35, at the artwork’s own shape (wide on desktop, portrait on mobile).', dev: "ESPOTS[{anchor: 34, size: 'row', art: {m, d}}]", run: () => { state.page = 2; go('all'); at('.espot.es-full', { quiet: true, top: 180 }); } },
  { tab: 'merch', id: 'E05', t: 'Labels off (as shoppers see it)', d: 'Turns off the eSpot labels.', dev: 'Toggle “Show eSpot labels” in Context.', run: () => { state.espotLabels = false; go('all'); at('[data-espot="es-festive"]', { quiet: true, top: 180 }); } },
  { tab: 'merch', id: 'E06', t: 'Trust strip', d: 'Auto-scrolling marquee under the top banner; pauses on hover.', dev: '.trust > ul.tr-track: items rendered twice (2nd copy aria-hidden), CSS translateX(-50%) loop, 40s desktop / 30s mobile. Reduced motion: static, swipeable.', run: () => { go('all'); scrollTo(0, 0); } },
  { tab: 'merch', id: 'E07', t: 'Store mode', d: 'eSpots step aside while browsing one store’s stock.', dev: '', run: () => { state.store = 's01'; go('all'); } },
  { tab: 'smart', id: 'Q08', t: 'Smart filters · Earrings', d: '18 KT (35.3%) · Studs (29.3%) · Diamond · Hoops · Gold · Drops · Plain gold · 22 KT. 9 values clear 5%; 14 KT (5.1%) is the one cut by the cap of 8.', dev: "SMART_FY.Earrings", run: () => go('earrings') },
  { tab: 'smart', id: 'Q09', t: 'Smart filters · Rings', d: '18 KT (34.4%) · Plain gold (31.9%) · Diamond (29.6%) · 14 KT · Gold · Silver. Six values clear 5%; Women (6.8%) is skipped as it covers 89% of rings.', dev: "SMART_FY.Rings", run: () => go('rings') },
  { tab: 'sort', id: 'Q10', t: 'Filters & Sort tabs open', d: 'Rail open and Sort open: both tabs a shade deeper pink.', dev: '.tb-filter.is-open · .sort-btn.is-open', device: 'd', run: () => { go('all'); state.sortOpen = true; renderToolbar(); } },
  /* System */
  { tab: 'sys', id: 'L01', t: 'First load', d: 'Skeleton tiles in the grid’s shape.', dev: '', run: () => go('all', { skeleton: true }) },
  { tab: 'sys', id: 'L02', t: 'Mobile · auto-load', d: 'Scroll down: batches 2 and 3 load on their own about 600 px before the end.', dev: 'IntersectionObserver on #auto-sentinel, rootMargin 0 0 600px 0. Disconnect after it fires; re-arm after render.', device: 'm', run: () => { go('all'); at('#grid-tail', { quiet: true, top: innerHeight + 200 }); } },
  { tab: 'sys', id: 'L03', t: 'Mobile · button takes over', d: 'After 2 auto batches (72 designs): “Show 24 more” button, footer reachable.', dev: 'autoMode = mobile && page ≤ 2. From page 3 the tail renders the button.', device: 'm', run: () => { state.page = 3; go('all'); at('#grid-tail', { quiet: true, top: innerHeight - 260 }); } },
  { tab: 'sys', id: 'L04', t: 'Desktop · Load more + page links', d: '“Show 60 more” button with “Showing 60 of 2,726” and page links underneath.', dev: 'Button = <a href="?page=2" rel="next">. Page links show 1, last, and current ±1.', device: 'd', run: () => { go('all'); at('#grid-tail', { quiet: true, top: innerHeight - 300 }); } },
  { tab: 'sys', id: 'L05', t: 'Loading a batch', d: 'Spinner in the tail; progress stays visible.', dev: 'aria-busy on the tail while loading.', run: () => { go('all'); state.loadingMore = true; renderTail(results().length, pageSize()); at('#grid-tail', { quiet: true, top: innerHeight - 260 }); } },
  { tab: 'sys', id: 'L06', t: 'Batch failed', d: 'Inline “Try again”; products already loaded stay.', dev: 'Announced in the live region. Retry re-requests the same page.', run: () => { go('all'); state.moreFail = true; renderTail(results().length, pageSize()); at('#grid-tail', { quiet: true, top: innerHeight - 260 }); } },
  { tab: 'sys', id: 'L07', t: 'Focus after Load more', d: 'Button pressed: focus lands on the first new product (pink outline) and the batch is announced.', dev: 'focus({preventScroll:true}) on [data-page-start=N] .name a; live region: “60 more designs loaded…”.', device: 'd', run: () => { go('all'); at('#grid-tail', { quiet: true, top: innerHeight - 300 }); setTimeout(() => loadMore(), 300); } },
  { tab: 'sys', id: 'L08', t: 'Deep link ?page=3', d: 'Opening a page-3 link loads batches 1–3 and scrolls to where batch 3 starts.', dev: 'Parse query on load → state.page = 3 → render → scroll to [data-page-start="3"].', device: 'd', run: () => { state.page = 3; go('all'); goPage(3); } },
  { tab: 'sys', id: 'L09', t: 'Jump with page links', d: 'Page link 2 shows batches 1–2 and scrolls to batch 2.', dev: 'Load-more model: page k = batches 1…k. Each link is a real href for crawlers.', device: 'd', run: () => { state.page = 3; go('all'); goPage(2); } },
  { tab: 'sys', id: 'L10', t: 'Back from a product page', d: 'Reloads the page as if returning from a product: same batches, same product in view, briefly outlined.', dev: 'sessionStorage {search, page, y, sku, at}; restore if same URL and < 30 min; history.scrollRestoration = manual.', run: () => { state.page = 2; go('all'); const p = results()[Math.round(pageSize() * 1.3)]; saveReturn(p); location.reload(); } },
  { tab: 'sys', id: 'L11', t: 'End of list', d: 'Calm end note and Back to top; page links stay on desktop.', dev: '', run: () => { state.page = 9; go('rings'); at('#grid-tail', { quiet: true, top: innerHeight - 260 }); } },
  { tab: 'sys', id: 'L12', t: 'No results', d: 'Suggests the one removal that brings designs back.', dev: 'Compute with the facet counts already returned; no extra call.', run: () => { state.f.type.add('Silver Jewellery'); state.f.price = { min: 50000, max: 100000 }; go('all'); } },
  { tab: 'sys', id: 'L13', t: 'Network error', d: 'Try again keeps filters.', dev: '', run: () => { state.error = true; state.f.karat.add('14'); go('all'); } },
  { tab: 'sys', id: 'L14', t: 'Slow network', d: 'Turns on Slow network; Load more takes longer and shows the spinner.', dev: '', run: () => { state.slow = true; go('all'); } },
  /* Responsive */
  { tab: 'resp', id: 'R01', t: 'Desktop 1440', d: 'Rail + 4 columns.', dev: '', device: 'd', run: () => go('all') },
  { tab: 'resp', id: 'R02', t: 'Laptop 1280', d: 'Rail + 3 columns.', dev: '', device: 'l', run: () => go('all') },
  { tab: 'resp', id: 'R03', t: 'Tablet 820', d: 'Filters drawer, 3 columns, sort dropdown.', dev: '', device: 't', run: () => go('all') },
  { tab: 'resp', id: 'R04', t: 'Mobile 390', d: 'Pill, 2 columns, sheets.', dev: '', device: 'm', run: () => go('all') },
  { tab: 'resp', id: 'R05', t: 'Keyboard', d: 'Sort menu focused; arrows move, Esc closes and returns focus.', dev: '', device: 'd', run: () => { go('all'); state.sortOpen = true; renderToolbar(); setTimeout(() => { const b = $('.sort-menu .is-on'); b && b.focus(); }, 50); } },
  /* Category pages: one scenario per page (generated from NAV) */
  ...NAV.map((k, i) => ({ tab: 'pages', id: 'N' + String(i + 1).padStart(2, '0'), t: SCEN[k].label + (SCEN[k].parent ? ' (in ' + SCEN[SCEN[k].parent].label + ')' : ''),
    d: (LIVE[k] && LIVE[k].count ? LIVE[k].count.toLocaleString('en-IN') + ' designs live · ' : '') + (smartFor(k).length ? 'smart filters: ' + smartFor(k).map(c => c[0]).join(' · ') : 'no smart filters'),
    dev: (LIVE[k] && LIVE[k].cgid ? 'cgid ' + LIVE[k].cgid + ' · ' : '') + "?cat=" + k, run: () => go(k) })),
  /* Size + weight */
  { tab: 'bag', id: 'B18', t: 'Size + weight, many sizes', d: 'All sizes in one view; in-stock ones white, the rest grey with “Request”. Weight chips are the in-stock variants: picking 3.74 g selects 17.20 MM and the price follows.', dev: 'variants(p) = [{size, weight, price}] (live: Tile-LowestGrossWeight per size). Weight chip carries data-size, so one handler keeps both rows in sync.', run: () => { go('rings'); const r = ALL.find(p => p.cat === 'Ring' && ringSizes(p).length > 4); openSize(r, { size: ringSizes(r)[2] }); } },
  { tab: 'bag', id: 'B19', t: 'One size in stock (live norm)', d: 'Most live designs have one size in stock: it is pre-selected with its weight and price; every other size is requestable.', dev: 'Real data: 22 of 24 bangles and every mangalsutra sampled have one in-stock size.', run: () => { go('bangles'); const b = results().find(p => variants(p).length === 1 && variants(p)[0].weight); onAdd(b); } },
  { tab: 'bag', id: 'B20', t: 'Tap a size not in stock', d: 'Opens the request form with that size already chosen.', dev: 'size-req → lead mode, lead.size preset.', run: () => { go('rings'); const r = ALL.find(p => p.cat === 'Ring' && ringSizes(p).length > 4); openSize(r); sheetCtx.lead.size = sizeRange(r).find(z => !variantOf(r, z)); sheetCtx.mode = 'lead'; drawSize(); } },
  { tab: 'bag', id: 'B21', t: 'Size guide · rings', d: 'Live guide content (how to measure, size ↔ diameter table, tolerance) inside the same sheet. Rows this design has in stock are marked and tappable; others say Request.', dev: 'MIA_SIZE_GUIDES[sizeChart] (live sizeGuideTemplateHtml). Row ↔ size matched on the unit column (diameter / cm / inches).', run: () => { go('rings'); const r = ALL.find(p => p.cat === 'Ring' && ringSizes(p).length > 4); openSize(r, { mode: 'guide', size: ringSizes(r)[1] }); } },
  { tab: 'bag', id: 'B22', t: 'Size guide · bracelets (cm)', d: 'Bracelet guide: CMS ↔ inches; the bracelet’s in-stock length is marked.', dev: 'size-chart-bracelets', run: () => { go('bracelets'); const b = results().find(p => p.sizeChart === 'size-chart-bracelets' && variants(p).length); openSize(b, { mode: 'guide' }); } },
  { tab: 'bag', id: 'B23', t: 'Size guide · mangalsutra (inches)', d: 'Mangalsutra length guide: CMs ↔ inches (no measuring steps on the live guide).', dev: 'size-chart-Mangalsutra', device: 'm', run: () => { go('mangalsutra'); const m = results().find(p => variants(p).length); openSize(m, { mode: 'guide' }); } }
]);

/* ---------------- Explorer bridge ---------------- */
const TOGGLES = [['showEspots', 'eSpots on'], ['showBreakers', 'Section breakers on'], ['showStoreShop', 'Shop by store on'], ['loggedIn', 'Logged in'], ['loc', 'Location known (560034)'], ['slow', 'Slow network'], ['storeApiFail', 'Store stock API fails'], ['atcFail', 'Add to bag fails'], ['failMore', 'Load more fails'], ['espotLabels', 'Show eSpot labels'], ['variantB', 'Post-add: sticky bar (variant B)'], ['smartChips', 'Smart filters (quick chips)'], ['returningOn', 'Returning shopper (personalisation)']];
function toggles() { return { showEspots: state.showEspots !== false, showBreakers: state.showBreakers !== false, showStoreShop: state.showStoreShop !== false, loggedIn: state.loggedIn, loc: !!state.loc, slow: state.slow, storeApiFail: state.storeApiFail, atcFail: state.atcFail, failMore: !!state.failMore, espotLabels: !!state.espotLabels, variantB: state.variant === 'b', smartChips: state.smartChips !== false, returningOn: !!state.returningOn }; }
function setToggle(k, v) {
  if (k === 'returningOn') { const s = state.scen; fresh(['variant', 'smartChips', 'loggedIn', 'loc', 'showEspots', 'showBreakers', 'showStoreShop']); state.returningOn = v; state.recent = v ? RECENT_SAMPLE() : []; state.wish.clear(); persoSeed(v); state.scen = s; render(); return; }
  if (k === 'loc') state.loc = v ? LOC_DEFAULT : null;
  else if (k === 'variantB') { state.variant = v ? 'b' : 'a'; if (!v) hideAtcBar(); else if (state.lastAdded) { state.atcBarOff = false; showAtcBar(); } }
  else if (k === 'showStoreShop') { state.showStoreShop = v; if (!v) { state.store = null; state.storeLoading = false; } }
  else state[k] = v;
  syncCtaStyle();
  render();
}
/* CTA style test: solid pink Add to bag + light-pink wishlist, no border (body class; CSS in site.css). Survives case switches. */
function syncCtaStyle() { document.body.classList.remove('cta-light'); }   /* Mia pink Add to bag is final; the light-pink test is retired */
const IN_FRAME = window.parent !== window;
function post(msg) { if (IN_FRAME) parent.postMessage(Object.assign({ from: 'mia-site' }, msg), '*'); }
function announce() {
  post({ type: 'ready', tabs: TABS, toggleDefs: TOGGLES, toggles: toggles(), cases: CASES.map(c => ({ tab: c.tab, id: c.id, t: c.t, d: c.d, dev: c.dev, device: c.device || null })) });
}
const TAG_DEFAULTS = TAGS.map(x => [x.on, x.label]);
function cleanSlate() { Object.keys(BREAKER_OVERRIDE).forEach(k => delete BREAKER_OVERRIDE[k]); TAGS.forEach((x, i) => { x.on = TAG_DEFAULTS[i][0]; x.label = TAG_DEFAULTS[i][1]; }); closeOverlay(); hideMinibag(); hideAtcBar(); hideToast(); clearTimeout(reloadT); }
function runCase(id) {
  const c = CASES.find(x => x.id === id); if (!c) return;
  cleanSlate(); Object.keys(SMART_PIN).forEach(k => delete SMART_PIN[k]); fresh(['variant', 'smartChips', 'returningOn', 'showEspots', 'showBreakers', 'showStoreShop']); syncCtaStyle(); c.run(); post({ type: 'state', toggles: toggles() });
}
function hardReset() { cleanSlate(); Object.keys(SMART_PIN).forEach(k => delete SMART_PIN[k]); try { sessionStorage.clear(); } catch (e) { } fresh(); syncCtaStyle(); scrollTo(0, 0); render(); post({ type: 'state', toggles: toggles() }); }
addEventListener('message', e => {
  const m = e.data || {}; if (m.to !== 'mia-site') return;
  if (m.type === 'hello') announce();
  else if (m.type === 'run') runCase(m.id);
  else if (m.type === 'reset') hardReset();
  else if (m.type === 'toggle') setToggle(m.key, m.val);
});

/* ---------------- Boot ---------------- */
fresh();
try { if (sessionStorage.getItem('mia-rail') === '0') state.rail = false; if (sessionStorage.getItem('mia-exit')) state.exitShown = true; } catch (e) { }
lastBp = bp();
const fromUrl = queryToState(location.search);
render({ skeleton: true });
setTimeout(() => {
  if (!tryRestore()) { render(); if (fromUrl && state.page > 1) goPage(state.page); }
  announce();
}, 350);
