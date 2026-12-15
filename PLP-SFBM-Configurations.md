# PLP configurations in SFBM (brand team)

Everything on the new PLP that the brand team can change in Salesforce Business Manager (SFBM) after go-live, without a code release. Each row says what can be changed, where it lives in SFBM, and the default we ship with. “Per PLP” = can be set differently for each category / listing page.

**Highlights:** Category PLPs · New PLPs from existing categorisation · Sort options · Ribbon tags on product tiles · Mobile quick filters (the two filters outside the Filter button)

## 1. Category PLPs

Every category in the catalogue gets its own PLP automatically.

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Create a PLP for a category | Assign products to a storefront catalogue category; the PLP, its URL, breadcrumb and header link follow from the category. | Merchant Tools › Products and Catalogs › Catalogs › Storefront catalogue › Categories | Earrings, Rings, Bracelets & Bangles (Bracelets, Bangles), Necklaces & Pendants (Necklaces, Pendants), Mangalsutra, Silver, Collections, Gifting, Coins, Gift Cards |
| Sub-categories | Child categories show as tabs under the title and in the breadcrumb. | Category › sub-categories (online, sorted) | Bracelets & Bangles › Bracelets · Bangles |
| Page title, SEO title / description, URL | Display name, page title, meta description, URL slug. | Category › General / SEO / URL rules | Title = category display name |
| Online / offline, schedule | Turn a PLP on or off, or schedule it. | Category › Online flag, online from / to | Online |
| Header category bar & mobile menu | Which categories appear, their order and labels. | Content slot / category “show in menu” + position | Live site order |

## 2. New PLPs from existing categorisation

New listing pages are built from categories and attributes that already exist, following the same PLP rules (same template, filters, tiles, breakers).

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Attribute-led PLP | A PLP defined by a category + refinements, e.g. “18 KT Earrings”, “Diamond Rings”, “Gifts under ₹10K”. | New category with a dynamic product-assignment rule (category + attribute / price), or a search-driven URL with preset refinements | /en_IN/18-karat-earrings (live today) |
| Campaign / collection PLP | Hand-picked or rule-based products for a campaign or collection. | Category with manual assignment or a product-assignment rule; schedule | Collections › Aurum, Hornbill Edit |
| Inherits the PLP rules | A new PLP automatically gets: the live filter set of its products, smart filters (if configured), mobile quick filters (default: two most-used), sort options, tags, eSpots and section breakers. | No extra setup; override any setting in the sections below | — |
| Rules for a new PLP | 1 category = 1 PLP. Name it by what shoppers search for. Needs ≥ 2 products to show filters and sort. Add it to the header / menu only if it is a top-level category. | Checklist for the brand team | — |

## 3. Sort options

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Sort options shown | Add, remove, rename or re-order the options in the Sort menu. | Merchant Tools › Search › Sorting Rules + Sorting Options (storefront) | Best Matches · New Arrivals · Best Sellers · Popularity · Price (Low To High) · Price (High to Low) · Discount |
| Default sort per PLP | Which option a PLP opens with. | Category › default sorting rule | Best Matches |
| Ranking behind each option | How “Best Matches”, “Best Sellers”, “Popularity” rank products (boosts, buries, pinned products). | Sorting rule definitions, Search › Searchandizing (boost / bury / pin) | Live rules |

## 4. Ribbon tags on product tiles

One tag per tile; the first tag in priority order that is ON and applies wins.

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Turn a tag type on / off | Show or hide any tag type. Hiding a tag never changes the offer itself (price, discount line and cart stay). | Custom site preference / content asset “PLP tags” (one row per type) | All on |
| Tag text | Rename any tag; {pct} inserts the offer %. | Same | In Store · On Offer · Best Seller · New Arrival · {pct}% Off · {pct}% off on making charges |
| Priority order | Which tag wins when several apply. | Same (position) | In Store › Custom › On Offer › Best Seller › New Arrival › % Off › % off on making charges |
| Custom tag (any text) | Free text per product, e.g. “Lightweight”, “Only 3 made”. | Product attribute “tag” (Products › product › Attributes) | Empty |
| Custom tag length | Characters before the tag switches to a fixed width with back-and-forth scroll. | Site preference | 22 characters |
| Tag colours | Gradient per tag type (deep → light shade). | Theme config (rare change) | Gold · Magenta · Mia pink · Emerald · Plum · Rose gold |

## 5. Mobile quick filters (the two filters outside the Filter button)

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Two quick filters per PLP | Choose which two filter groups sit between Sort and Filter on mobile, e.g. Price instead of Type on a budget-led page. | Category custom attribute “mobileQuickFilters” (two refinement ids) | Default = the page’s two most-used groups (GA). Bangles: Karat · Price |
| Fallback | If a chosen group isn’t on the page (or has < 2 values), the next most-used group fills the slot. | Automatic | — |

## 6. Filters (desktop rail, tablet drawer, mobile sheet)

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Filter groups and values | Which refinements a PLP offers, labels, value order, buckets. | Merchant Tools › Search › Search Preferences / category Refinement Definitions | Same as live site |
| Group order | Order of groups in the rail and sheet. | Refinement definitions (position) | By usage: Karatage · Jewellery Type · Style · Category · Metal · Shop For · Price · Availability … |
| Groups open by default | How many groups start expanded on desktop. | Site preference | 3 |
| Values shown before “Show all” | Per group. | Site preference | 6 |
| Price bands | Bands offered under Price and on budget chips. | Price refinement buckets | Under ₹10K · ₹10K–25K · ₹25K–50K · ₹50K–1L · Above ₹1L |
| Availability options | Labels and order. | Refinement definition | Available only in store · Exclude Out Of Stock |

## 7. Smart filters (chip row above the grid)

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Chips per PLP | Which chips show, their order and labels. | Category custom attribute “smartFilters” (list of refinement values) | From GA usage: ≥ 5% of filtering users, max 8 (e.g. Earrings: 18 KT · Studs · Diamond · Hoops · Gold · Drops · Plain gold · 22 KT) |
| Campaign override | Temporarily replace a PLP’s chips (e.g. price chips during a sale), with dates. | Same attribute with schedule, or content slot | Off |
| Turn the chip row off | Per PLP. | Category attribute | On |

## 8. eSpots (CMS banners)

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Master switch | Turn all eSpots on a PLP on / off (top banner + grid). | Category attribute / content slot enabled | On |
| Top banner | Desktop and mobile artwork, link, alt text, schedule. | Content slot “plp-top” (Online Marketing › Content Slots) | Wedding gifts strip |
| Grid eSpots | Artwork (desktop + mobile, text and CTA inside the image), link, alt text. | Content slots “plp-grid-n” | Festive Magic · 9kt Gold · Hornbill Edit |
| Position | “Before product N”. | Slot configuration | Before products 6, 16, 35 |
| Size per device | Footprint in tiles: 1×1, 2×1, 2×2 … 4×2, or a full row; mobile / tablet / desktop. | Slot configuration | 1×1 · 2×2 · full row |
| Schedule, audience, priority | Start / end dates, customer groups, tie-break when two land together. | Slot configuration › schedule / customer groups / rank | — |
| Visibility | Hide when filters are applied / in store mode. | Slot configuration | Hidden at 2+ filters and in store mode |

## 9. Section breakers (S02–S15)

Each breaker can be configured on its own; the layout engine handles placement on every device.

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Master switch | Turn all section breakers on a PLP on / off. | Category attribute | On |
| Each breaker on / off | Enable or disable any breaker, per PLP. | Content asset “PLP breakers” (one entry per breaker) | All on (each also has its own show / hide rules) |
| Heading | The section name. | Same | e.g. Recently Viewed |
| Subheading | Static line that sparks the action. | Same | e.g. Revisit Your Radiance |
| Button text | CTA label; tokens like {total}, {size} are filled automatically. | Same | e.g. Book a free valuation |
| Background colour | Any light colour per breaker. | Same | Warm palette (ivory, sand, champagne, blush) |
| Background image | Optional image instead of the colour (desktop + mobile files); colour shows while it loads. | Same (image fields) | None |
| Accent colour | Subheading colour. | Same | Brand pink ink |
| Art photo | Photo beside the copy on Gold Exchange, Expert, Gifting. | Same | Product photo |
| Order / priority | Which breaker takes the first slot. | Same (priority number) | Offer in bag › personalised › Recently viewed › Offer › Budget › Set › Exchange › Gifting › Expert |
| Rhythm | First row and spacing between breakers. | Site preference | Row 2, then every 4 product rows |
| Visibility rules | Hide when filters are applied, in store mode, for new shoppers. | Same | As per breaker spec (breakers.html) |
| Einstein rule per breaker | Which Einstein recommender / rule fills the breaker’s products; swap or tune without code. | Merchant Tools › Einstein › Recommendations (recommender id set on the breaker) | Recently Viewed → “recently-viewed”; Picked for You → “products in category you viewed”; Complete the Set / Frequently bought together → “product-to-product (bought together)”; New Designs → “new arrivals in affinity category”; Rings in Your Size → rule: ring + last size in stock |
| Offer card (S09) | Copy follows the live cart; link for “Explore Applicable Products”. | Promotion + content asset | Wedding gifting deals listing |

## 10. Frequently bought together (after Add to bag)

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| On / off | Show the panel after Add to bag. | Site preference | On |
| Einstein rule | Recommender that picks the products. | Einstein › Recommendations | Product-to-product (bought / worn together) |
| Number of products | How many cards. | Recommender setting | 6 |

## 11. Offers and discounts

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Flat % off / % off making charges | Promotions and their % (tile shows the struck price and the discount line). | Merchant Tools › Online Marketing › Promotions | Sample values |
| Making charges cart offer | Eligible products, tiers (1 item 50%, 2+ 100%), dates. | Promotions + qualifying product list | Live offer |
| “On offer” filter value | Lets shoppers filter to offer designs. | Refinement definition | On |

## 12. Shop by store (Omni)

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| On / off per PLP | Show or hide the Shop by store control. | Category attribute / site preference | On |
| Stores, hours, stock | Store list, timings, store stock feed. | Merchant Tools › Online Marketing › Stores; inventory lists | Live |

## 13. Page, tiles and trust strip

| Setting | What you can change | Where in SFBM | Default / example |
|---|---|---|---|
| Trust strip | Items, icons, wording, T&C link for items with *. | Content asset “plp-trust” | BIS hallmarked gold · Certified natural diamonds · A Tata product · Lifetime exchange* · Easy Returns* · Free shipping · Try it at a Mia store |
| Products per load | Batch size for Load more, per device. | Site preference | Mobile 24 · Tablet 36 · Laptop 48 · Desktop 60 |
| Photos per tile | How many product images the tile carousel shows. | Site preference | 4 |
| Size guides | How-to-measure steps, table, tolerance per size chart. | Content assets per size chart (size-chart-rings, -bangles, -bracelets, -Mangalsutra) | Live guides |
| Personalised breakers | Turn personalisation on / off. | Site preference | On |

## Existing configurations

**All configurations available in SFBM today must remain available on the new PLP. Existing settings carry over as they are, or are adjusted to fit the new PLP where the new design needs it, but the ability to configure them (catalogue, search and sorting rules, refinements, content slots, promotions, Einstein, stores, site preferences) must not be lost. The configurations above are additions on top of what is possible today.**
