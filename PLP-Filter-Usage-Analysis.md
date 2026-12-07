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
| 4 | **Smart chips are generated from the data** per page: the top 10 values available on that page, at most 3 per group so the row mixes sections, one chip per label. Values that keep ≥80% of the page are skipped (e.g. Women = 2,417 of 2,726 designs on All Jewellery). A campaign can override a page (`SMART_PIN`). | §2–3 |
| 5 | **Mobile pill = Sort · two most-used groups · Filter.** All/Earrings/Rings: Karat · Type (was Price · Metal). Silver: Category · Shop for. Coins: Karat · Metal. | Karatage 26.7% + Type 23.5% vs Price 5.0% + Metal 8.0% |
| 6 | **Availability: "Available only in store" listed first**, plus "Exclude Out Of Stock". The two are mutually exclusive. "In store only" is also a smart chip. | 80.5% of Availability use |
| 7 | **Try On and Quick Delivery removed** (filters, chips, Try On tag). | 0.04% and 0.01% |

Resulting chip rows:
- **All Jewellery:** 18 KT · Gold · Diamond · 22 KT · 14 KT · Silver · Earrings · In store only · Under ₹10K · ₹10K–25K
- **Earrings:** 18 KT · Gold · Diamond · Studs · 22 KT · 14 KT · Hoops · Drops · Silver · In store only

## 5. Caveats and tracking fixes

1. **No page dimension.** Counts are site-wide, so the Earrings page is ranked using karat clicks from every PLP. Add `page_type` / `category` to the filter event to rank per category.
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
