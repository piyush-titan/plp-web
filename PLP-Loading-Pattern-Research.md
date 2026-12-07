# PLP loading pattern: infinite scroll vs pagination vs Load more

*Mia by Tanishq · shoppers 18–40 · about 91% mobile · AOV about ₹14K · PLPs of 500–2,700 designs · researched 1 Dec 2026*

## Verdict

**Use a hybrid "Load more":**
- **Mobile:** auto-load the first 2 batches as the shopper scrolls, then switch to a **Load more** button that shows progress.
- **Desktop:** use the **Load more** button from the start, with numbered page links underneath for search engines and for people who like landmarks.
- **All devices:** every batch has its own URL (`?page=3`). Back from a product page returns the shopper to the exact spot.

Don't use pure infinite scroll, and don't use Google-style numbered pagination as the main pattern.

| | Infinite scroll | Numbered pagination | **Hybrid Load more** |
|---|---|---|---|
| Feels like a feed (Gen Z / millennial habit) | ✅ | ❌ | ✅ (first 2 batches) |
| Comparing and refinding pieces (₹14K is a considered buy) | ❌ | ✅ | ✅ |
| Footer reachable (stores, exchange, contact) | ❌ | ✅ | ✅ |
| Shopper knows how much is left | ❌ | ✅ | ✅ ("Showing 48 of 537") |
| Back from a product page keeps your place | ⚠️ hard | ✅ | ✅ (with URL + restore) |
| SEO (Google can crawl every product) | ⚠️ needs extra work | ✅ | ✅ (button is a real link) |
| Speed on long sessions (memory, responsiveness) | ❌ | ✅ | ✅ |
| Mobile friction | ✅ lowest | ❌ highest | ✅ low |

## Why

1. **Jewellery shopping is goal-driven, not entertainment.**
   - **What NN/g says:** infinite scroll suits browsing similar items "with no particular task or goal in mind (entertainment, news, social)". It's *not* recommended when people want to "find something specific" or "compare items in a long list". [NN/g, Infinite Scrolling: When to Use It, How to Do It (2022)](https://www.nngroup.com/articles/infinite-scrolling-tips/)
   - **How Mia's shoppers behave:** they shortlist and come back to pieces, so they fit the compare-and-find case.
2. **Younger shoppers do expect a feed feel on mobile.**
   - NN/g notes infinite scroll is "well-suited for mobile devices" because the thumb is already swiping.
   - Auto-loading the first two batches keeps that flow. The button then adds a natural pause and keeps the footer reachable.
   - No study proves that the TikTok/Instagram habit lifts commerce conversion. This is a reasoned inference, so confirm it with an A/B test.
3. **Load more beats pagination on mobile.** NN/g says Load more fixes the footer and "illusion of completeness" problems of infinite scroll, and is "particularly popular in mobile". Its cost is one tap, so people may see slightly fewer products. Auto-loading the first two batches offsets that.
4. **The pros and cons Google lists match this.** Infinite scroll causes "scrolling fatigue because of unclear result size". Pagination "gives users insight into result size and current position". Load more needs real links for crawling. [Google: Pagination, incremental page loading and Search](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)
5. **Speed.**
   - Lighthouse warns above 800 DOM elements and fails above 1,400.
   - Large pages slow taps and scrolling, which hurts INP. [web.dev: DOM size and interactivity](https://web.dev/articles/dom-size-and-interactivity)
   - A shopper who keeps scrolling through 2,700 designs with infinite scroll will hit this.
   - A button gives a natural place to stop, and lets us drop products that are far off-screen.
6. **Back button.**
   - NN/g lists losing your place on Back as a core failure of infinite scroll.
   - Fix it with per-batch URLs, a sessionStorage restore and back/forward cache eligibility. [web.dev: bfcache](https://web.dev/articles/bfcache)

## Mia today (checked live, 1 Dec)
- **All Jewellery:** loads 24 designs and shows "Showing 24/2,726".
- **More products:** the next batch comes from an **invisible auto-load trigger** (`Search-UpdateGrid?start=24&sz=24`, with `opacity: 0`). That's infinite scroll with no visible fallback.
- **In our automated scroll test it didn't load more products.** Check on a real phone. If it fails for real users, they're stuck at 24 of 2,726 designs.
- **No `?page=` URL:** a refresh or a return from a product page can lose the shopper's place.

## Competitors
Most Indian jewellery sites use a "View more" / "Load more" button. This is **unverified** (from page HTML only, not tested live).

| Brand | Signal | Likely pattern |
|---|---|---|
| CaratLane | "VIEW MORE" + `rel=next` | Load more |
| Tanishq | "Show More" / "Load More" | Load more |
| GIVA (Shopify) | `?page=2` | Paginated URLs |
| BlueStone | `rel=next` | Unclear |

## Recommended spec (for the developer)

**Loading**
- **Batch size:** 24 on mobile and 36 or 48 on desktop. Keep it a multiple of the column count so rows are always full. A/B test it.
- **Mobile:** an IntersectionObserver auto-loads batches 2 and 3 about 600 px before the end. After that, show the **Load more** button.
- **Desktop:** button from the first batch. Optional numbered links (1 2 3 … 23) below it.

**The button and progress**
- **Button:** a real `<a href="?page=N+1">` styled as a button, so Google follows it. JavaScript intercepts the click and appends the batch.
- **Progress:** "Showing 48 of 537 designs" with a thin progress bar above the button. When everything is loaded, show an end note and "Back to top".

**URLs and SEO**
- **URL:** update the address bar with `history.replaceState('?page=N')` as each batch becomes the main one.
- **Canonical:** each page canonicalises to itself, not to page 1.
- **Filter and sort URLs:** `noindex`.

**Back from a product page**
- Before leaving, save `{url, page, scrollY, sku}` in sessionStorage. On Back, render pages 1…N and scroll to the sku.
- Keep the page bfcache-eligible: no `unload` handlers.

**Performance and accessibility**
- **Speed:** past about 120 products, drop the images of tiles far off-screen, or use list virtualisation.
- **Accessibility:** after Load more, move focus to the first new product. Announce "24 more designs loaded" in a polite live region.

**Other rules**
- **Section breakers:** keep them at fixed positions in the grid and don't count them as products. A page URL must always show the same products.
- **Errors:** if a batch fails, show an inline "Try again". Products already loaded stay on screen.

## How to prove it (A/B)
- **Arms:** A is Load more only. B is auto-load 2 batches, then Load more (recommended).
- **Measure:**
  - PLP → product page CTR, add-to-bag and revenue per session.
  - Products viewed per session, how far down the page shoppers reach, footer clicks and store/lead clicks.
- **Duration:** at least 2 weeks, mobile and desktop reported separately.

## Gaps in the evidence
- **Baymard:** their product-list loading research is paywalled, so no Baymard numbers are quoted.
- **Etsy:** its known infinite-scroll test that hurt engagement couldn't be re-checked, and it was a 2012 desktop test.
- **Studies:** no published jewellery- or India-specific study was found.
- **Competitors:** their behaviour wasn't tested in a live browser.
