# Mia by Tanishq: web PLP revamp, analysis and recommendation

**Inputs reviewed (30 Nov 2026)**
- Agency deck: *MIA_Collection_CRO_Deck.pdf* (Troopod, 9 fixes)
- Agency prototype: https://mohsufonit.github.io/mia_cp/ (source code read, not just the screenshots)
- Live site: `/en_IN/all-jewellery`, `/en_IN/rings`, `/en_IN/earrings` and one ring PDP (HTML parsed for facets, tiles and PDP data)
- Our app PLP prototype: `App Developments/PLP/prototype` (v5)
- Web research: NN/g, Google Search Central, competitor sites checked live (CaratLane, BlueStone, GIVA, Melorra, Tanishq)

**Goals used to score every idea:** conversion · leads · store visits · a "wow, I want to keep scrolling" experience.
**Rule:** we build only low-effort/high-impact or high-effort/high-impact ideas. Anything that costs a lot and returns little gets cut.

---

## 1. TL;DR

| # | Agency fix | Verdict | Why (one line) |
|---|---|---|---|
| 01 | Spec line + star rating on card | **Spec line: BUILD** · **Ratings: DROP for now** | We already have the spec data. Mia has **no review system**, and the agency's stars are generated from the SKU, not real reviews. |
| 02 | Occasion / Bestseller / Budget filters | **Budget + Best Sellers: BUILD as quick chips** · **Occasion filter: DROP** | Budget maps to the existing Price facet and Best Sellers to the existing sort. "Occasion" has no data behind it, and filters must match the live site. |
| 03 | "Starting from ₹X" | **DROP** (decided 1 Dec) | Karats are separate SKUs on Mia, so the deck's 14K/18K/22K premise doesn't hold. Cards show the real price only. |
| 04 | Product comparison | **DROP** | No research or competitor evidence supports it (see §4). It's a high-effort, low-output build. |
| 05 | Sticky mini-cart bar | **A/B test** (decided 1 Dec) | A (recommended): desktop mini-bag flyout + mobile toast with Checkout. B: the agency's sticky bar. Both are in the prototype; drop B if it doesn't lift PLP → checkout. On mobile, B stacks with the Sort/Filter pill. |
| 06 | Curated strips above the grid | **CHANGE** | Strips above the grid push products below the fold. Put them **inside** the grid as section breakers (the app already does this). |
| 07 | Scarcity + "17 people viewing" | **Keep the real "Only 1 left"** · **DROP the viewer count** | "Only 1 Left" is already live and real. Viewer counts carry a false-urgency (dark pattern) risk and need real-time infrastructure. |
| 08 | Gift Finder quiz | **CHANGE: 1-tap Gifting module** | "Wife / Sister / Mother" doesn't map to any product data, so every answer returns the same products. Use Shop For + price bands instead. |
| 09 | Exit-intent pop-up | **Desktop only, lead-focused, A/B** | On mobile there's no real exit signal, and intercepting the back button is hostile (and Google flags intrusive interstitials). |
| — | **Omni: shop by store + product in store** | **MUST BUILD** | It's your differentiator. It drives store visits and captures leads, and no competitor does it this well. |
| — | **Desktop left filter rail, open by default, hideable** | **MUST BUILD** | You asked for it, and it's the desktop norm for a 2,700-SKU catalogue. |

**Net scope: 6 builds, 4 changes, 3 drops.** The work moves from gimmicks to **card clarity, faster narrowing, omni and lead capture.**

---

## 2. What the agency got right, got wrong, and left vague

### Right (keep the thinking)
- **Cards must earn the click.** Today's live tile shows only price, name, badge and "Only 1 Left". A spec line is a cheap template change with real benefit.
- **Budget is a natural entry point.** One-tap price presets beat typing a min/max. The live site's Price facet is just two number inputs.
- **Best Sellers as social proof.** The live site already has a *Best Sellers* sort and *Best Seller* / *Trending* badges, so we just make them easier to reach.
- **Trust cues early** (BIS hallmark, Tata/Tanishq, exchange) and **affordability cues** (EMI / Mia plans) at a ₹14K AOV.

### Wrong (factually or technically)
1. **Ratings on cards.** Mia PDPs have no ratings or review markup (we checked: no `ratingValue`, no review widget). In the agency build, `reviewParts()` makes up a 4.3–4.9★ rating and 48–384 "reviews" from a hash of the SKU, and it also uses that to decide which products get "Bestseller" and low-stock tags. **Showing any of this to customers would be fabricated social proof.**
2. **"Starting from" for 14K/18K/22K variants.** On Mia, karat is a facet and each product has a single karat. The only variant that changes price is **size** (the PDP passes `dwvar_…_size` and gross weight changes with size).
3. **Their filters ≠ your filters.** They added *Occasion, Stone, Wearer, Offer* and Style values like *Signet / Stackable* that don't exist on the live site. Your rule is that filter data stays identical.
4. **"CaratLane and BlueStone both offer comparison."** We checked their ring PLPs live and found no compare feature. Every competitor uses a **wishlist** to shortlist instead (§4).
5. **A hero banner above the grid.** In their build, the first product shows up roughly 1,400px down on mobile. On a PLP, every pixel before the first product costs you.
6. **Fonts and colour.** They used Inter and Playfair. We'll use **Albert Sans + Fraunces** with **#d14a61**.

### Vague or inconsistent
- The deck says Cart→Checkout is **14.4% vs a 40% benchmark**, but their code says **8.1% vs 30%**. No source for either.
- The deck says compare holds **3** products and the build holds **4**.
- "Each extra click costs 20–30% of that cohort" and "sliders have below 20% completion" are stated without sources. Treat them as opinion.
- "30% of buyers are gift-motivated" and "gift buyers have 20–35% higher AOV": ask the agency for the data source. If it's real, that's useful.
- Most Cart→Checkout leakage happens on the **cart page and in checkout**, not the PLP. The PLP can only nudge it.

---

## 3. Live-site facts we must preserve (source of truth)

**Sort:** Best Matches · New Arrivals · Best Sellers · Popularity · Price (Low To High) · Price (High to Low) · Discount

**Facet order:** Price → Jewellery Type → Product Category *(all-jewellery only)* → Shop For → Karatage → Metal → Style *(earrings)* / Diamond Clarity → Metal Colour → Size *(rings)* → Try On → Availability → Quick Delivery *(all-jewellery)*

| Facet | Values (all-jewellery unless noted) |
|---|---|
| Price | Min ₹ / Max ₹ (free input) |
| Jewellery Type | Coins, Diamond Jewellery, Gold Jewellery, Jewellery with Gemstones, Platinum Jewellery, Silver Jewellery |
| Product Category | Anklet, Bangle, Bracelet, Brooch, Chain, Charm, Coin, Cufflinks, Earrings, Earrings & Necklace Set, Earrings & Pendant Set, Kada, Mangalsutra, Necklace, Nose Pin, Pendant, Ring, Silver Idol, Toe Rings |
| Shop For | Kids, Men, Unisex, Women |
| Karatage | 9, 14, 18, 22, 24, 925, 999 |
| Metal | Gold, Platinum and Gold, Silver |
| Diamond Clarity | I1/I2, I2, SI2 |
| Metal Colour | Gold, Rose, Silver, White, White and Rose, Yellow, Yellow and Rose, Yellow and White, Yellow White and Rose |
| Style (earrings) | Studs, Hoops, Drops, Jhumkas… (**dirty data**: "Stud"/"Studs", "Hoop"/"Hoops", "Oreange Peel,Hoops" and similar duplicates) |
| Size (rings) | 15.60 MM … 19.90 MM |
| Try On | Virtual-Try On |
| Availability | Exclude Out Of Stock |
| Quick Delivery | "Not Quick Delivery" (only value: **data bug**) |

**Live tile today:** image carousel, price, name, badge (Best Seller / Trending), "Only 1 Left", Add to Bag, wishlist, View Similar (Syte).

**Data-hygiene flags for the catalogue team:** Style duplicates, Quick Delivery having only one value, and Metal Colour "Gold" overlapping with "Yellow". The UI will **display the data as is** but we recommend fixing it at the source.

---

## 4. Deep dive: is "Compare products" worth it?

**Verdict: don't build it.**

| Evidence | Finding |
|---|---|
| **NN/g, *Comparison Tables*** ([link](https://www.nngroup.com/articles/comparison-tables/)) | Comparison tables work for **compensatory, spec-heavy, mutually exclusive** choices (electronics, plans). They are **unnecessary for items chosen mainly on looks (clothing and accessories are named)**, and for items that aren't mutually exclusive. Jewellery is both. |
| **NN/g, *Compensatory vs Non-compensatory Decisions*** ([link](https://www.nngroup.com/articles/compensatory-noncompensatory-decisions/)) | **Filters** do the narrowing (karat, metal, price), which is our real lever. What decides a jewellery purchase is how a piece looks and feels, and that can't go in a table. |
| **Competitors, checked live** | CaratLane, BlueStone, Melorra and Tanishq ring PLPs: **0 compare features**. GIVA's only "compare" strings are Shopify's `compareAtPrice` (the strikethrough price). **All five use a wishlist.** |
| **Mia's own platform** | SFCC ships with compare code ("You may compare up to four items…"), but Mia has chosen **not** to show it. It could be switched on cheaply, but we still don't recommend it. |
| **Mobile (91% of traffic)** | A side-by-side table on a 375px screen fits about 2 columns of mostly identical specs (most rings are 14KT · Yellow · I2), so there's little to compare. |
| **Usage benchmarks** | We found no public A/B data showing compare lifting conversion in fashion or jewellery. Baymard's research is paywalled and couldn't be checked, so treat any "compare lifts X%" claim as unproven. |

**What does the shortlisting job better, at lower effort:**
1. **Wishlist** (already exists): make saving instant, with an Undo toast and a heart count in the header.
2. **View similar** (Syte, already exists): this is the jewellery version of compare ("show me more like this").
3. **Recently viewed** rail as an in-grid module (in the app prototype).
4. **Later, if data supports it:** a "Compare your wishlist" view on the wishlist page, side by side with images. This is low effort because it reuses the wishlist and isn't on the PLP.

---

## 5. Recommended feature set (what we'll build)

Effort: **L** low · **M** medium · **H** high. Impact is against our goals.

### Must-have
| Feature | Effort | Impact | Goal | Notes |
|---|---|---|---|---|
| **Desktop left filter rail**: open by default, "Hide filters" toggle, sticky, facet counts, live result count, applied chips above the grid | M | High | Conversion | Grid goes 3→4 columns when the rail is hidden. The hide/show state is remembered for the session. |
| **Mobile/tablet sort + filter**: floating pill (as in the app), two-pane filter sheet, quick chips | M | High | Conversion | Copied from the app prototype, recoloured. |
| **Spec line on card** (e.g. "14KT yellow gold · Diamond") | L | High | Conversion | From existing Karatage, Metal Colour and Jewellery Type. Gross weight is optional if it's in the search index. |
| **Budget quick chips** → Price facet presets (Under ₹10K, ₹10K–25K, ₹25K–50K, ₹50K–1L, Above ₹1L) | L | High | Conversion | No new data. A chip only shows if it has results. |
| **Best Sellers chip** → applies the existing Best Sellers sort | L | Med | Conversion | |
| **Omni: Shop by store** (store-mode PLP) + **Product in store** on every tile (sheet with stores near you, call, directions, book a visit, "I'm interested" for store-only pieces) | H | **Very high** | Leads + store visits | Your differentiator. All flows already exist in the app. On desktop they become a side drawer. |
| **Real scarcity only**: "Only 1 left" (live today) | L | Med | Conversion | No viewer counts. |
| **Added-to-bag feedback**: A = desktop mini-bag flyout + mobile toast with Checkout; B = sticky bar | L | Med | Conversion | Ship as an A/B test. |

### In-grid section breakers (from the app, one job each)
Store near you · Shop by budget · Complete the set · Own it monthly (Mia plans/EMI) · Spend-more offer · Gold exchange (lead) · Talk to an expert (lead) · Recently viewed · Gifting (1-tap: For her / For him / Under ₹10K / Under ₹25K / Gift card) · The Mia promise (trust).
Each module shows only when it's relevant. Gifting and Budget hide once filters are applied, and none appear before the first 2 rows of products.

### "Wow" layer (low effort, high delight; must not slow the page)
- Image swap on hover (desktop) and a swipeable carousel (mobile), as on the live site
- Fraunces display title with a live count ("537 designs")
- Smooth skeleton → image fade-in, and the layout never jumps
- Large-tile toggle on mobile and density toggle on desktop
- Back from PDP **returns to the same scroll position and filters** (biggest hidden UX win)
- Respects `prefers-reduced-motion`

### Desktop-only, A/B
- **Exit-intent**: fires once per session after 30s or more, only if nothing was added to bag or saved. Three options: *Talk to an expert* (callback lead) · *Find it in a store* · *Best sellers*. Never on mobile.

### Dropped
Compare · star ratings (until there's a real review system) · "X people viewing" · Occasion filter · recipient-based gift quiz · "Starting from" pricing · above-grid curated strips and hero carousel.

---

## 6. Responsive plan

| Breakpoint | Layout |
|---|---|
| **≥1280 desktop** | Header → breadcrumb → title + count → quick chips + Sort (right) → **[filter rail 280px] + 4-col grid** (5 cols if the rail is hidden on wide screens) |
| **1024–1279 laptop** | Rail 256px + 3 cols (4 when hidden) |
| **768–1023 tablet** | No rail. "Filters" button opens a side drawer, 3-col grid, sort dropdown |
| **<768 mobile** | App pattern: floating Sort/Filter pill, 2-col grid (1-col toggle), bottom sheets |

---

## 7. Edge-case explorer: modules (pill tabs in the prototype)

The prototype will have a **pill tab bar** to pick a module. Each tab shows that module's states and edge cases with one-click "Show me" triggers and dev notes, plus a **Reset** button that clears every selection, filter, bag, wishlist and toggle.

Planned tabs: **Page & header · Filters (desktop rail) · Filters (mobile sheet) · Sort & quick chips · Product card · Add to bag & sizes · Wishlist · Omni: shop by store · Omni: product in store · Section breakers · Loading, empty & errors · Responsive & accessibility · Analytics events.**

Some of the edge cases we'll cover:
- **Filters:** zero-result combinations (option disabled with a count of 0, not hidden), facet missing for a category, single-value facet hidden, Price min > max, non-numeric price, very long Category list (show more), dirty Style values, rail hidden while filters are applied (badge on the "Show filters" button), deep-link URL with filters, back/forward restores state, mobile sheet "Apply" vs live update, desktop updates instantly with a debounce.
- **Card:** missing image fallback, 1 image only, very long name (2-line clamp), on-offer vs not, store-only piece (no price, "I'm interested"), gift card price range, coin quantity stepper, ring needs a size, already in bag, out of stock with "Exclude out of stock" off.
- **Omni:** location denied, unserved pincode, store with nothing in this category, store API failure, details remembered, not near you (other cities), last piece at a store.
- **System:** slow network skeleton, load-more failure, end of list, logged-out wishlist, session expiry, Try-On unavailable on desktop.

---

## 8. How we'll measure

| Metric | Driven by |
|---|---|
| PLP → PDP CTR, PLP → ATC rate | Spec line, chips, card polish |
| Filter usage rate, time to first product click | Rail, budget chips |
| Store-sheet opens, leads (call, visit, size request, exchange, expert) | Omni + lead modules |
| Store-visit bookings → store footfall (if trackable) | Omni |
| Back-to-PLP scroll restore (bounce after PDP) | Scroll restore |
| Exit-intent CTR → lead (desktop) | Exit intent |

---

## 9. Decisions (confirmed 1 Dec 2026)
1. **Dropped:** compare, star ratings, viewer counts, Occasion filter, recipient gift quiz, "Starting from" pricing.
2. **Exit intent:** desktop only, lead-focused, A/B tested.
3. **PLPs in the prototype:** All Jewellery, Earrings, Rings, Silver Jewellery, Coins and Gift Cards, switchable.
4. **After Add to bag:** A (mini-bag + toast) against B (sticky bar). Keep whichever lifts PLP → checkout.
5. **Still open:** ask the agency for sources on the 14.4% / 8.1% cart → checkout figures and the "30% gift buyers" stat.

## 10. Prototype
Folder: `prototype/`. Serve it locally (`python3 -m http.server` inside the folder) and open `index.html`.
- **Explorer (`index.html`):** pill tabs per module, device switch (Desktop 1440, Laptop 1280, Tablet 820, Mobile 390), context toggles, rules per module, and every edge case with dev notes. **Reset** clears everything. **Copy link** shares the exact state; `[` and `]` step through cases.
- **Site (`site.html`):** the responsive PLP on its own.
- **Data:** `data.js` (sample products from the live site), `facets.js` (live filter snapshot, 30 Nov) and `stores.js` (sample stores), all shared with the app prototype.

## 11. Merchandising layer (CMS-configurable): `prototype/merch.js`
Everything marketing will change lives in one file, so in production it maps to CMS / Business Manager content slots.
- **Smart filters (`SMART`)**: the chip row on top, configured per category. Each chip is a facet value (`{f:'metal', v:'Silver'}`), a price band, a flag (Best Sellers / Try On) or a sort. A chip that would return 0 results is hidden. Values must exist in the live facet list.
- **Product ribbons (`RIBBONS`, `ribbonOf`)**: one ribbon per tile; priority is Best Seller › New In › Offer › Try On. A store-only piece shows "In store". The ribbon is a single frosted-white text label (no icon, no gradient) flush to the image's top-left corner; only Offer uses pink text.
- **Top eSpot (`ESPOT_TOP`)**: one slim banner above the breadcrumb (about 7:1 on desktop, 3:1 on mobile). Hidden in store mode.
- **In-grid eSpots (`ESPOTS`)**: `{at: index, span: 1 | 2 | 'full'}`. They sit between product tiles, kept off the section-breaker slots (`cols×2`, then every `cols×4`). They're hidden in store mode and when 2+ filters are applied, so they never block a focused shopper. The grid uses `grid-auto-flow: row dense`.
- **Trust strip (`TRUST`)**: a seamless auto-scrolling marquee under the top eSpot (list rendered twice, CSS loop). Soft neutral wash, no border; pauses on hover/focus and stops under `prefers-reduced-motion`. The copy is a sample and needs marketing/legal sign-off.
- **Colour & surface rule**: no black or dark fills. No pink borders and no coloured shadows. Pink appears only as a quiet fill for active/selected things (Filters, Sort, selected chips, Add to bag) and as the brand text colour. Resting controls use a neutral fill (`--fill #F4F1F2`), floating surfaces are frosted white with a 0.5px neutral hairline (same as the app PLP).
