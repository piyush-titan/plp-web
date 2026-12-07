# PLP loading: developer spec (hybrid "Load more")

**Status:** built in the prototype (`prototype/paging.js`, `grid.js`, `events.js`). See the explorer tab **Loading, empty & errors**, cases L01–L14 and H08–H09.
**Why this pattern:** see [PLP-Loading-Pattern-Research.md](./PLP-Loading-Pattern-Research.md).
**Platform today:** SFCC `Search-UpdateGrid?cgid=…&start=24&sz=24`. Everything below maps onto `start` / `sz`.

---

## 1. Behaviour

| Width | Batch size (`sz`) | Columns | How the next batch arrives |
|---|---|---|---|
| < 768 (mobile) | **24** | 2 (or 1) | Batches 2 and 3 **auto-load** when the shopper is about 600 px from the end. From batch 4, a **"Show 24 more"** button. |
| 768–1023 (tablet) | **36** | 3 | Button from the start, plus page links |
| 1024–1279 (laptop) | **48** | 3 (rail open) / 4 (rail hidden) | Button from the start, plus page links |
| ≥ 1280 (desktop) | **60** | 4 / 5 (rail hidden), 3 (bigger pictures) | Button from the start, plus page links |

- **Fixed size per width:** each batch size divides evenly by every column count used at that width, so rows are always full. It must be fixed per breakpoint, not per column count, because a `?page=N` URL has to return the same products no matter whether the filter rail is open.
- **Breakpoint change:** if the breakpoint changes mid-session, for example on rotation, keep the loaded products and use the new size from the next batch on.
- **Pages model:** in this load-more model, **page k = batches 1…k loaded**, scrolled to the start of batch k.

### The tail (below the grid)
```
Showing 120 of 2,726 designs
▬▬▬▬▬▬▬▬────────────────────────────── (progress bar)
            [ Show 60 more ]                 ← <a href="?page=3" rel="next">
       1   2   3   …   46                    ← page links (tablet/desktop only)
```
| State | Tail shows |
|---|---|
| Mobile, page 1–2 | Progress + spinner row "Loading more as you scroll" (this is the auto-load sentinel) |
| Loading | Progress + spinner "Loading more designs…", `aria-busy="true"` |
| More available | Progress + **Show N more** (N = min(batch, remaining)) + page links |
| Batch failed | Progress + "Couldn't load more designs. The ones above are still here." + **Try again** |
| All loaded | Progress + *"You've seen them all"* + Back to top (+ page links) |

**Page links:** show 1, the last page, and the current page ±1, with "…" for gaps. The current page has `aria-current="page"`. Clicking renders batches 1…k and scrolls to the start of batch k.

---

## 2. URLs and SEO
- **One URL per view, rewritten with `history.replaceState`** on every change (no new history entries):
  ```
  /en_IN/rings?sort=asc&karatage=14&metal=Gold|Silver&price=10000-25000&tryon=1&instock=1&store=s01&page=3
  ```
  The prototype uses its own short keys. In SFCC, map them to `prefn/prefv`, `pmin/pmax`, `srule` and `start`. Keep `page` human-readable; on the server, `start = (page-1) × sz`.
- **Load more is a real link:** `<a href="?page=N+1" rel="next">`. JS intercepts the click (`preventDefault`) and appends. Googlebot follows the href and gets a server-rendered page N.
- **Server render:** `?page=N` must render a stable set of products on the server. Recommended: render batch N on its own, with links to N−1 and N+1, for crawlers. Shoppers' JS then fills in batches 1…N−1 above it.
- **Canonical:** each page canonicalises to itself, not to page 1. Filter and sort variants get `noindex` or a canonical to the clean category URL.
- **No `#page=` fragments.** `rel=next/prev` is optional (Google ignores it).

---

## 3. Back from a product page
1. **On product click** (the tile link, image, set item, recently viewed or similar), save:
   ```js
   sessionStorage['mia-plp-return'] = { search: location.search, page, y: scrollY, sku, at: Date.now() }
   ```
2. **On PLP load**, if the record exists, `record.search === location.search` and it's less than 30 minutes old:
   - render batches 1…`record.page` (one request with `start=0&sz=page×size`, or sequential requests);
   - scroll the `sku` tile to about one-third down the viewport (fall back to `y`);
   - add `.was-viewed` (a 2.4 s pink outline) so the shopper sees where they were;
   - delete the record.
3. **Set `history.scrollRestoration = 'manual'`** so the browser doesn't jump before the products exist.
4. **Keep the page bfcache-eligible:** no `unload` listeners, and no `Cache-Control: no-store` on PLP HTML. When bfcache works the browser restores everything instantly; the steps above cover when it doesn't.

---

## 4. Implementation notes (from the prototype)

```js
// Auto-load: sentinel in the tail while mobile && page <= 2
new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); loadMore({ auto: true }); } },
  { rootMargin: '0px 0px 600px 0px' }).observe(sentinel);

function loadMore({ auto } = {}) {
  if (loading) return;                       // guard double-fires (sentinel + click)
  loading = true; renderTail('loading');
  fetch(`Search-UpdateGrid?…&start=${page*sz}&sz=${sz}`)
    .then(html => {
      page++;
      grid.insertAdjacentHTML('beforeend', html);   // APPEND: never re-render earlier tiles
      renderTail(); syncUrl();                       // replaceState ?page=N
      liveRegion('24 more designs loaded. Showing 72 of 2,726.');
      if (!auto) firstNewTile.querySelector('a').focus({ preventScroll: true });
      track('plp_load_more', { page, mode: auto ? 'auto' : 'button', shown, total });
    })
    .catch(() => renderTail('error'))                // loaded products stay
    .finally(() => loading = false);
}
```

- **Append, don't re-render.** Earlier tiles, images and section breakers must not flash or move.
- **Section breakers** sit at fixed product positions: after row 2, then every 4 rows (in product slots: `cols×2`, then every `cols×4`). They are not counted in "Showing N", and they never push products into another page.
- **Mark the first tile of each batch** with `data-page-start="N"`. It's used for jump-scroll, the focus target and restore.
- **Live region:** `<div id="sr-live" class="sr-only" aria-live="polite" aria-atomic="true">`.
- **Focus:** after a button press, focus the first new product's link. Auto-load never moves focus.
- **Filter, sort or category change:** reset to page 1, scroll to the top of results only if the shopper is below them, show skeletons, then re-arm auto-load. Mobile gets 2 fresh auto batches.
- **Errors:** a failed batch never removes loaded products. Retry re-requests the same `start`.

### Performance
- **Images:** keep `loading="lazy"` and `decoding="async"`, with a fixed 1:1 media box (no layout shift).
- **Long sessions:** past about 120 products (about 1,400 DOM nodes), either add `content-visibility: auto` with a measured `contain-intrinsic-size` per breakpoint, or virtualise off-screen rows. Test INP on a mid-range Android before enabling. Not built in the prototype.
- **Prefetch:** when the button scrolls into view, prefetch the next batch on idle so the tap feels instant.

---

## 5. Analytics
| Event | When | Payload |
|---|---|---|
| `plp_view` | First render | `category, total, store_id, page` |
| `plp_load_more` | Batch appended | `page, mode: auto\|button, shown, total` |
| `plp_page_jump` | Page link used | `page` |
| `plp_restore` | Back restore succeeded | `page, sku` |
| `plp_load_error` | Batch failed | `page, error` |
| `product_click` | Tile opened | `sku, position (absolute index), page` |

**Key reads:**
- the share of sessions reaching batch 3 or later;
- PDP CTR by position;
- the auto vs button share on mobile;
- how often Back restores land within one screen of the tile.

---

## 6. Acceptance criteria
1. **Mobile:** scrolling loads batches 2 and 3 automatically, and the button appears with 72 products loaded. The footer is reachable without loading more.
2. **Tablet and desktop:** no auto-loading. The button shows "Show N more" with the right N, and the page links are correct.
3. **The button is an `<a href>`** to `?page=N+1` and works with JS disabled (full page load).
4. **URL:** updates with each batch and filter change. Opening that URL in a new tab gives the same products and scrolls to the right batch.
5. **Back from a product page** brings the product back into view, outlined, with the same batches loaded, on both iOS Safari and Android Chrome.
6. **Focus:** after a button press, focus is on the first new product, and screen readers hear "N more designs loaded…".
7. **A failed batch** shows Try again and keeps loaded products. Retry succeeds without duplicates.
8. **Stability:** no layout shift when a batch appends, and earlier images don't reload.
9. **Filter change:** resets to batch 1, and mobile auto-loads 2 batches again.
10. **SEO:** Search Console's URL Inspection shows product links on `?page=2`.

## 7. A/B test (from the research)
- **Arms:** A is Load more only. B is auto-load 2 batches, then Load more (this build).
- **Primary metric:** revenue per session.
- **Secondary metrics:** PDP CTR, add-to-bag, products viewed, footer and store-lead clicks.
- **Duration:** at least 2 weeks, with mobile and desktop read separately.
