/* Mia web PLP · paging: hybrid Load more, URL per batch, deep links, back-from-PDP restore.
   Spec: ../PLP-Loading-Dev-Spec.md */
'use strict';

/* ---------------- Load more (button, auto sentinel, retry) ---------------- */
let autoIO = null;
function armAuto() {
  if (autoIO) autoIO.disconnect();
  const s = $('#auto-sentinel'); if (!s || !window.IntersectionObserver) return;
  // Start fetching ~600 px before the shopper reaches the end, so the next batch is usually ready in time
  autoIO = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { autoIO.disconnect(); loadMore({ auto: true }); } }, { rootMargin: '0px 0px 600px 0px' });
  autoIO.observe(s);
}
function loadMore(o) {
  o = o || {};
  if (state.loadingMore) return;
  const res = results(), size = pageSize(), from = state.page * size;
  if (from >= res.length) return;
  state.loadingMore = true; state.moreFail = false;
  renderTail(res.length, from);
  later(() => {
    state.loadingMore = false;
    if (state.failNext || state.failMore) { state.failNext = false; state.moreFail = true; renderTail(res.length, from); srSay('Couldn’t load more designs. Try again.'); return; }
    state.page++;
    const to = Math.min(res.length, state.page * size);
    const grid = $('#grid'); grid.insertAdjacentHTML('beforeend', tilesHTML(res, from, to)); measureGrid();
    settleImages(grid);
    renderTail(res.length, to);
    syncUrl();
    srSay((to - from) + ' more designs loaded. Showing ' + to.toLocaleString('en-IN') + ' of ' + Math.max(displayCount(), res.length).toLocaleString('en-IN') + '.');
    // Button press: move focus to the first new product so keyboard and screen-reader users continue from there.
    // Auto-load: leave focus alone; the shopper is mid-scroll.
    if (!o.auto) { const first = grid.querySelector('[data-page-start="' + state.page + '"] .name a'); if (first) first.focus({ preventScroll: true }); }
    track('plp_load_more', { page: state.page, mode: o.auto ? 'auto' : 'button', shown: to, total: res.length });
  }, state.slow ? 1400 : 600);
}
function goPage(k) {
  state.page = Math.max(1, k); state.moreFail = false;
  renderGrid(); syncUrl();
  const t = $('#grid [data-page-start="' + state.page + '"]');
  if (t) scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - $('#hdr').offsetHeight - $('#toolbar').offsetHeight - 16) });
  track('plp_page_jump', { page: state.page });
}
function srSay(msg) { const r = $('#sr-live'); if (!r) return; r.textContent = ''; setTimeout(() => { r.textContent = msg; }, 30); }
function track(name, data) { if (window.console && state.debug) console.info('[track]', name, data); }

/* ---------------- URL: one shareable, crawlable address per view ----------------
   ?cat=rings&sort=asc&karatage=14&metal=Gold|Silver&price=10000-25000&tryon=1&instock=1&store=s01&page=3
   Written with replaceState (no history spam); read on load. */
const URL_KEYS = { type: 'type', cat: 'category', shopFor: 'shopfor', karat: 'karatage', metal: 'metal', style: 'style', clarity: 'clarity', colour: 'colour', rsize: 'size', weight: 'weight' };
function stateToQuery() {
  const q = new URLSearchParams(), f = state.f;
  if (state.scen !== 'all') q.set('cat', state.scen);
  if (state.store) q.set('store', state.store);
  if (state.sort !== 'best') q.set('sort', state.sort);
  Object.keys(URL_KEYS).forEach(k => { if (f[k].size) q.set(URL_KEYS[k], [...f[k]].join('|')); });
  if (f.price) q.set('price', f.price.min + '-' + (f.price.max === Infinity ? '' : f.price.max));
  if (f.storeOnly) q.set('storeonly', '1');
  if (f.onOffer) q.set('onoffer', '1');
  if (f.inStock) q.set('instock', '1');
  if (state.page > 1) q.set('page', state.page);
  return q.toString();
}
function pageHref(k) { const q = new URLSearchParams(stateToQuery()); if (k > 1) q.set('page', k); else q.delete('page'); const s = q.toString(); return s ? '?' + s : location.pathname; }
function syncUrl() {
  const s = stateToQuery(), want = s ? '?' + s : location.pathname;
  if (location.search !== (s ? '?' + s : '')) try { history.replaceState(null, '', want); } catch (e) { }
}
function queryToState(search) {
  const q = new URLSearchParams(search); if (![...q.keys()].length) return false;
  if (SCEN[q.get('cat')]) state.scen = q.get('cat');
  if (STORE_BY[q.get('store')]) state.store = q.get('store');
  if (SORTS.some(s => s[0] === q.get('sort'))) state.sort = q.get('sort');
  Object.keys(URL_KEYS).forEach(k => { const v = q.get(URL_KEYS[k]); if (v) v.split('|').forEach(x => state.f[k].add(x)); });
  const pr = q.get('price'); if (pr && /^\d*-\d*$/.test(pr)) { const [a, b] = pr.split('-'); state.f.price = { min: +a || 0, max: b ? +b : Infinity }; }
  state.f.storeOnly = q.get('storeonly') === '1'; state.f.onOffer = q.get('onoffer') === '1'; state.f.inStock = state.f.storeOnly ? false : q.get('instock') === '1';
  const pg = parseInt(q.get('page'), 10); if (pg > 1) state.page = pg;
  return true;
}

/* ---------------- Back from a product page ----------------
   On product click: save { search, page, scrollY, sku, at } in sessionStorage.
   On load: if the record matches this URL and is < 30 min old, render pages 1…page, scroll the product back
   into view and mark it. bfcache usually restores the page instantly; this covers the cases it doesn't. */
const RETURN_KEY = 'mia-plp-return';
function saveReturn(p) {
  try { sessionStorage.setItem(RETURN_KEY, JSON.stringify({ search: location.search, page: state.page, y: Math.round(scrollY), sku: p.id, at: Date.now() })); } catch (e) { }
}
function tryRestore() {
  let r; try { r = JSON.parse(sessionStorage.getItem(RETURN_KEY) || 'null'); } catch (e) { }
  if (!r || r.search !== location.search || Date.now() - r.at > 30 * 60 * 1000) return false;
  try { sessionStorage.removeItem(RETURN_KEY); } catch (e) { }
  state.page = Math.max(state.page, r.page);
  render();
  const t = $('#grid [data-tile="' + r.sku + '"]');
  requestAnimationFrame(() => {
    if (t) { scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - innerHeight / 3) }); t.classList.add('was-viewed'); setTimeout(() => t.classList.remove('was-viewed'), 2400); }
    else scrollTo({ top: r.y });
  });
  return true;
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
