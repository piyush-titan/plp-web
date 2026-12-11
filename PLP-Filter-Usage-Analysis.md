# Filter usage analysis (GA4) and how filters are presented

**Source:** `download (13).csv`, GA4 property "Mia Live", exploration "Filters – Free form 1", 1 Jan – 4 Dec 2026, metric **event count** (dimensions: `filterName`, `filterValue`). Every figure below comes from that file.

## 1. What is in the export

| Bucket | Events | Used here? |
|---|---:|---|
| Grand total of the event | 527,487,313 | — |
| `(not set)` filter name and value (two rows) | 524,132,513 (99.36%) | No: the event fires without filter parameters |
| Named rows | 3,354,800 | — |
| Gold Rate Trends / Gold Price Today / Gold Rate History | 483,037 | No: gold-rate page widget, not a PLP filter |
| Quiz rows (Who is this gift for? · What is your budget? · Occasion) and `NA` | 212 | No |
| **PLP filter events (base for all % below)** | **2,871,551** | Yes |

## 2. Which filter groups people use

| Group | Events | Share |
|---|---:|---:|
| Karatage | 765,546 | 26.7% |
| Jewellery Type | 673,913 | 23.5% |
| Style | 368,768 | 12.8% |
| Product Category | 340,416 | 11.9% |
| Metal | 228,939 | 8.0% |
| Shop For | 164,888 | 5.7% |
| Price | 143,455 | 5.0% |
| Availability | 82,192 | 2.9% |
| Metal Colour | 57,846 | 2.0% |
| Size | 30,817 | 1.1% |
| weight | 6,775 | 0.2% |
| Diamond Clarity | 6,026 | 0.2% |
| Try On (+ "virtual try on") | 1,109 | 0.04% |
| Best Sellers (Low Making Charge 479 · On offer 177 · Best Seller 21) | 677 | 0.02% |
| Quick Delivery | 184 | 0.01% |

- The top 3 groups make up 63.0% of filter use; the top 5 make up 82.8%.
- Price, which the live rail shows first, accounts for 5.0%.
- Try On and Quick Delivery together are under 0.05%. This supports removing them.

## 3. Values that matter

| Group | Top values (events) |
|---|---|
| Karatage | 18 (342,751) · 22 (147,313) · 14 (130,777) · 9 (109,479) |
| Jewellery Type | Gold Jewellery (331,060) · Diamond Jewellery (209,406) · Silver Jewellery (81,371) · Jewellery with Gemstones (48,900) |
| Style | Studs (152,915) · Hoops (88,205) · Drops (86,589) · Jhumka (12,677) |
| Product Category | Earrings (68,761) · Chain (40,007) · Necklace (35,500) · Bracelet (30,548) · Finger Ring (27,546) · Bangle (27,113) · Pendant (21,295) · Ring (21,046) |
| Metal | Gold (174,022) · Silver (49,936) · Platinum and Gold (4,981) |
| Shop For | Women (92,118) · Men (40,840) · Unisex (24,245) · Kids (6,539) |
| Price | Below ₹10000 (54,156) · Less Than ₹25000 (48,828) · ₹25000–₹50000 (22,807) · ₹50000–₹100000 (10,343) · ₹100000 And More (7,270) |
| Availability | Show Products Available In Store (66,129, 80.5%) · Exclude Out Of Stock (15,301) |

## 4. The calls (built in the prototype)

| # | Decision | Evidence |
|---|---|---|
| 1 | **Rail groups ordered by use**, most-used first: Karatage · Jewellery Type · Style · Category · Metal · Shop For · Price · Availability · … Groups, labels and values stay exactly as the live API. | §2 |
| 2 | **The 3 most-used groups on each page open by default**; the rest stay collapsed. Any group with a selection opens, and the shopper's open/close choice is remembered. This also roughly halves the rail's height (see the sticky-rail note). | Top 3 = 63.0% |
| 3 | **List groups sort values by use**, so the 6 shown before "Show all" are the 6 most used. Scale groups (Karatage, Size, Weight, Price) keep their natural order because scales are scanned, not searched. | §3 |
| 4 | **Smart chips are fixed per page from the FY page-level export** (superseded the site-wide rule; see §6). | §6 |
| 5 | **Mobile pill = Sort · two most-used groups · Filter.** All/Earrings/Rings: Karat · Type (was Price · Metal). Silver: Category · Shop for. Coins: Karat · Metal. | Karatage 26.7% + Type 23.5% vs Price 5.0% + Metal 8.0% |
| 6 | **Availability: "Available only in store" listed first**, plus "Exclude Out Of Stock". The two are mutually exclusive. It is not a smart chip: per page it stays under 5% of filtering users (§6). | 80.5% of Availability use |
| 7 | **Try On and Quick Delivery removed** (filters, chips, Try On tag). | 0.04% and 0.01% |

The chip rows per page are in §6.

## 5. Caveats and tracking fixes

1. **No page dimension.** Counts are site-wide, so the Earrings page is ranked using karat clicks from every PLP. Add `page_type` / `category` to the filter event to rank per category. *(Resolved for smart chips by the per-page FY export, §6.)*
2. **Event count, not users or conversions.** Popularity is not the same as purchase influence. Add `filter_apply → add_to_cart / purchase` to the funnel.
3. **99.36% of the event has no filter parameters.** The event fires on other interactions; separate it from the gold-rate widget too.
4. **Label variants split the counts.** Clean these in the catalogue:
   - Hoop / Hoops, Stud / Studs, Jhumka / Jhumkas, Sui Dhaaga / Sui dhaaga (all four pairs are separate values on the live Style filter today);
   - Finger Ring / Ring (counted as Ring here, since "Finger Ring" is not a live value);
   - LADIES / Ladies / Female / Women;
   - 50 GM / 50 Gm;
   - I1/I2 / I1-I2 / I1 I2;
   - Availability `true` / `false` (762);
   - USD price bands (51).
5. **Price band label mismatch.** "Less Than ₹25000" is mapped to the prototype's ₹10K–25K band; confirm the live band's lower limit.
6. **Refresh** `GA_USAGE` in `prototype/merch.js` quarterly. It's generated from this export, and nothing in it is hand-typed.

## 6. Smart filters per page (FY page-level export)

**Source:** `Filter usage - FY.xlsx`, GA4 "Mia Live", "Filter – FY data-<page>", 1 Apr – 11 Dec 2026, metric **Total users** per `filterName` × `filterValue`, one sheet per page (13 pages). "Filtering users" = the sheet's grand total: users who applied at least one filter on that page. A user can pick several values, so shares add up to more than 100%. Every number below comes from that file, except the "% of designs" figures, which are the live listing counts in `prototype/facets.js`.

### 6.1 Rules (one rule set for every page)

| # | Rule | Why |
|---|---|---|
| 1 | A value earns a chip when **≥5% of that page's filtering users** pick it. | It's the natural break on every page: Earrings goes 10.2% → 5.4% → 5.1% → 3.7%; Rings 6.8% → 4.9%; Bangles 10.6% → 4.1%; Mangalsutra 20.8% → 4.8%. The chips that pass capture **72–91%** of all filter selections on the 9 single-category pages. |
| 2 | **Skip values that don't narrow:** Shop For "Women", and the page's own category (e.g. "Bracelet" on Bracelets). | Women is 96.7% of Earrings, 89.2% of Rings, 86.6% of Silver and 88.7% of All Jewellery designs. As a chip it removes almost nothing. |
| 3 | **One chip per label.** Jewellery Type "Gold Jewellery" is labelled **Plain gold** (as in the app), so it doesn't clash with Metal **Gold**. Metal "Silver" folds into Jewellery Type "Silver" when both pass. | Two chips that both say "Silver" read as a bug. |
| 4 | **Max 8, ordered by usage.** | About 7 chips fit the ~650 px desktop row before the arrow, and about 4 show on a 390 px phone. Order puts the most-used first. The cap only bites on 3 pages: Earrings (cuts 14 KT, 5.1%), Silver and the two multi-category pages. Everything cut stays in the rail. |
| 5 | A page with under 1,000 filtering users **borrows from the other pages**; a page with no data gets **no chips**. | All Jewellery has 22 filtering users, too few to rank on its own (§6.5). Coins and Gift Cards aren't in the export. |
| 6 | A chip that returns no designs is hidden (existing `chipHas`). | Never lead to an empty grid. |

### 6.2 The chip row for every page

Percent = share of the page's filtering users. **Capture** = share of all filter selections on the page that the chip row covers.

| Page | Filtering users | Chips | Smart filters (in order) | Capture |
|---|---:|---:|---|---:|
| Earrings | 106,882 | 8 | 18 KT 35.3% · Studs 29.3% · Diamond 20.1% · Hoops 19.1% · Gold 14.8% · Drops 10.3% · Plain gold 10.2% · 22 KT 5.4% | 81% |
| Rings | 99,981 | 6 | 18 KT 34.4% · Plain gold 31.9% · Diamond 29.6% · 14 KT 18.0% · Gold 10.0% · Silver 8.5% | 78% |
| Necklace | 63,374 | 6 | Plain gold 44.2% · 18 KT 29.8% · Diamond 20.2% · 9 KT 10.0% · Gold 9.8% · 14 KT 6.2% | 72% |
| Necklaces & Pendants | 47,533 | 8 | Plain gold 43.0% · 18 KT 35.9% · Diamond 23.8% · Gold 9.3% · 14 KT 5.4% · Drops 5.4% · Necklaces 5.3% · 22 KT 5.0% | 80% |
| Bracelets | 33,834 | 7 | 18 KT 42.9% · Diamond 21.9% · Gold 13.2% · Plain gold 11.8% · Silver 7.9% · 14 KT 6.0% · 22 KT 5.9% | 73% |
| Silver Jewellery | 23,507 | 8 | For men 23.9% · Bracelets 22.3% · Earrings 17.3% · Chains 15.8% · Rings 14.4% · Bangles 13.6% · Earrings & Necklace Set 13.3% · Necklaces 13.0% | 63% |
| Mangalsutra | 19,570 | 4 | 18 KT 57.0% · 22 KT 37.3% · Plain gold 26.8% · Diamond 20.8% | 91% |
| Pendants | 16,852 | 8 | Plain gold 37.1% · 14 KT 28.6% · Gemstones 17.9% · Silver 14.6% · Gold 13.4% · 18 KT 10.4% · Diamond 6.7% · 22 KT 6.7% | 84% |
| Bangles | 15,108 | 3 | 18 KT 58.6% · 22 KT 56.0% · Diamond 10.6% | 84% |
| Bracelets & Bangles | 9,830 | 7 | 18 KT 44.2% · Diamond 22.9% · Gold 16.7% · Plain gold 12.6% · 14 KT 7.1% · 22 KT 6.4% · Bracelets 5.3% | 73% |
| Collections | 5,059 | 8 | Plain gold 27.7% · Diamond 15.5% · 14 KT 13.9% · Earrings 13.5% · 18 KT 12.1% · Necklaces 9.9% · Gold 8.1% · Rings 7.4% | 62% |
| Gifting | 1,053 | 8 | Gold 31.7% · Plain gold 25.6% · 18 KT 16.7% · Diamond 15.0% · 14 KT 11.1% · Earrings 10.8% · Gemstones 10.7% · Bracelets 9.2% | 54% |
| All Jewellery | 22 (derived, §6.5) | 8 | 18 KT 33.8% · Plain gold 24.9% · Diamond 20.9% · Earrings 13.0% · Rings 11.6% · Gold 10.5% · Necklaces 9.6% · 14 KT 8.9% | — |
| Coins · Gift Cards | not in export | 0 | — | — |

**Optimal number:** this isn't one fixed number. It follows the data on each page and runs from **3 to 8**. Single-category pages land at 3–8 because usage is concentrated: Bangles is almost entirely 18 KT vs 22 KT, so 3 chips cover 84%. Category-led pages (Silver, Collections, Gifting) have flat usage. 12–15 values pass 5% there, so the cap of 8 applies and their capture is lower (54–63%). On these pages the rail's Product Category group carries the rest.

Values cut by the cap (still in the rail):
- **Earrings:** 14 KT 5.1%.
- **Silver:** Anklets 12.4%, Earrings & Pendant Set 10.0%, Pendants 7.0%, Kada 6.1%, Unisex 5.9%.
- **Collections:** 22 KT 7.4%, Pendants 7.0%, Bangles 5.3%.
- **Gifting:** 22 KT 8.6%, Necklaces 8.4%, Pendants 7.5%, Rings 6.7%, 24 KT 6.6%, Chains 6.3%, For men 5.8%.

### 6.3 What the data says is *not* a smart chip

| Candidate | Evidence | Call |
|---|---|---|
| Price presets (Under ₹10K…) | Price isn't in this export. | No default price chips. Add per page if a page-level price export shows ≥5%. A campaign can still pin them (`SMART_PIN`, explorer Q04). |
| Available only in store | 0.0–4.8% of filtering users; highest is Mangalsutra at 4.8%. | Rail only (first in Availability). |
| Ring size | Rings: Size 4.2% of filtering users in total, spread over many sizes; the top size is 0.5%. | Rail only. The personalised "In your ring size" breaker (S14) covers this need. |
| Try On | 0.00–0.29% on every page. | Already removed. |
| Shop For: Women | 3.2–17.4% of users, but 87–97% of designs. | Skipped: doesn't narrow. |

### 6.4 Observations to act on (outside the chip row)

1. **18 KT is the #1 value on 6 of 13 pages** (Earrings, Rings, Bracelets, Bangles, Mangalsutra, Bracelets & Bangles) and in the top 3 on 3 more. The live listing counts in `facets.js` show only 40 of 949 earrings and 38 of 537 rings at 18 KT, against 536 and 264 at 14 KT. Either 18 KT demand is far ahead of the range, or the karat value is mapped inconsistently. It's worth checking with merchandising.
2. **The mobile pill's two quick slots could follow the page.** Earrings: Style (37% of selections) and Karatage (27%), against Karat · Type today. Rings: Type (43%) · Karatage (35%). Silver: Category (76%) · Shop For (22%), already so. Not changed in this round.
3. **Gold vs Plain gold:** on 9 pages both Metal "Gold" and Jewellery Type "Gold Jewellery" pass 5%. These are different filters on the live site, so both are kept, with distinct labels.

### 6.5 All Jewellery: borrowed from the other 12 pages

All Jewellery has only 22 filtering users, so its own data can't rank chips. Its row is built from the other 12 pages instead: 442,583 filtering users in total.

1. **The mix: 3 category chips and 5 material chips.** All Jewellery spans every category, like Collections and Gifting. On those mixed listings, Product Category is the most-used group. It takes about a third of selections among Category, Type, Karatage and Metal: Collections 40%, Gifting 32%, and All Jewellery's own 22 users 31%. A third of 8 chips is 3.
2. **Material chips: the values that win on almost every page.** Percent is pooled filtering users across the 12 pages; the bracket shows on how many pages the value passes 5% by itself.
   - 18 KT 33.8% (11 of 12)
   - Plain gold 24.9% (10)
   - Diamond 20.9% (11)
   - Gold 10.5% (9)
   - 14 KT 8.9% (9)
   - 22 KT (8.0%, 9 pages) is next and is cut by the cap.
   - Studs (7.1%) and Hoops are earring-only, passing on 1 of 12 pages, so they're left out.
3. **Category chips: Earrings, Rings, Necklaces.** These are the three categories most used on the mixed listings (Collections + Gifting users: Earrings 13.0%, Ring 11.6%, Necklace 9.6%, then Pendant 7.1%). They're also the three category pages with the most filtering users: Earrings 106,882, Rings 99,981, Necklace 63,374 (plus Necklaces & Pendants 47,533). Rings counts both "Ring" and "Finger Ring".
4. **Order:** chips are sorted by %. That interleaves categories with materials, so the first 4 on a phone (18 KT · Plain gold · Diamond · Earrings) cover both kinds of intent.
5. **Live counts:** every chip narrows the listing. Earrings 931, Ring 536 and Necklace 256 of 2,726 designs; Metal Gold 1,841 of 2,726, which still removes about a third.

Replace this with All Jewellery's own data once it reaches 1,000 filtering users. The GA page mapping for All Jewellery may also be worth checking: 22 users over 8 months is very low for the broadest listing.

**Where it lives:** `SMART_FY` in `prototype/merch.js` (all 13 pages, with the % behind each chip), mapped to prototype pages by `SMART_PAGE`. Refresh quarterly from the same GA export.
