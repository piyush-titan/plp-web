/* Mia web PLP · core: helpers, data, state, filtering. Classic scripts share globals across files. */
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const short = n => n >= 100000 ? '₹' + (n / 100000).toString().replace(/\.0$/, '') + 'L' : n >= 1000 ? '₹' + Math.round(n / 1000) + 'K' : inr(n);
const plural = (n, w) => n.toLocaleString('en-IN') + ' ' + w + (n === 1 ? '' : 's');
const num = id => parseInt(String(id).replace(/\D/g, ''), 10) || 0;
/* Wishlist heart: the live site's tile icon (heartsmall-red.svg, 16 px grid), filled when saved. */
const HEART_D = 'M8.41325 13.8733C8.18659 13.9533 7.81325 13.9533 7.58659 13.8733C5.65325 13.2133 1.33325 10.46 1.33325 5.79332C1.33325 3.73332 2.99325 2.06665 5.03992 2.06665C6.25325 2.06665 7.32659 2.65332 7.99992 3.55998C8.67325 2.65332 9.75325 2.06665 10.9599 2.06665C13.0066 2.06665 14.6666 3.73332 14.6666 5.79332C14.6666 10.46 10.3466 13.2133 8.41325 13.8733Z';
const heart = on => '<svg class="hrt" viewBox="0 0 16 16" aria-hidden="true"><path d="' + HEART_D + '" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* Similar designs: the live site's shop-similar.svg (frame + magnifier) */
const SIMILAR_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M14.85 2.6c0-.8-.65-1.45-1.45-1.45H10.7V0h2.7C14.84 0 16 1.16 16 2.6v2.7h-1.15zM1.15 2.6c0-.8.65-1.45 1.45-1.45H5.3V0H2.6C1.16 0 0 1.16 0 2.6v2.7h1.15zM13.4 14.85c.8 0 1.45-.65 1.45-1.45v-2.7H16v2.7c0 1.44-1.16 2.6-2.6 2.6h-2.7v-1.15zM1.15 13.4c0 .8.65 1.45 1.45 1.45h2.7V16H2.6C1.16 16 0 14.84 0 13.4v-2.7h1.15z"/><path fill-rule="evenodd" d="M9.65 7.32a2.23 2.23 0 1 1-4.45 0 2.23 2.23 0 0 1 4.45 0zm-.28 2.76a3.38 3.38 0 1 1 .81-.81l2.38 2.37-.81.81z"/></svg>';
const ic = (n, cls) => '<span class="ms ' + (cls || '') + '" aria-hidden="true">' + n + '</span>';
const bp = () => matchMedia('(min-width:1024px)').matches ? 'd' : matchMedia('(min-width:768px)').matches ? 't' : 'm';

/* ---------------- Data ---------------- */
/* pages-data.js adds the 9 live listings (Bracelets … Gifting): their designs, filters, live order and real size variants. */
const PD = window.MIA_PAGES || { facets: {}, products: [], extra: {}, sizes: {}, rank: {} };
const ALL = (window.MIA_PRODUCTS || []).concat(PD.products);
const BYID = {}; ALL.forEach(p => { BYID[p.id] = p; });
Object.keys(PD.extra).forEach(id => { if (BYID[id]) BYID[id].pg = PD.extra[id]; });
Object.keys(PD.sizes).forEach(id => { if (BYID[id]) Object.assign(BYID[id], PD.sizes[id]); });
const PAGE_RANK = {}; Object.keys(PD.rank).forEach(k => { PAGE_RANK[k] = {}; PD.rank[k].forEach((id, i) => { PAGE_RANK[k][id] = i; }); });
const onPage = k => p => (p.pg || []).indexOf(k) > -1;
const STORES = window.MIA_STORES || [];
const STORE_BY = {}; STORES.forEach(s => { STORE_BY[s.id] = s; });
const LIVE = JSON.parse(JSON.stringify(Object.assign({}, window.MIA_FACETS || {}, PD.facets)));
/* Retired filters (business decision, Dec 2026): Quick Delivery and Virtual Try-On no longer exist, so they are
   dropped from every PLP even if the search API still returns them. */
const RETIRED_GROUPS = new Set(['quick', 'tryOn']);
const NEAR_KM = 25;
const LOC_DEFAULT = { pin: '560034', label: 'Koramangala, Bengaluru' };
const MAX_MULTI = 10;
const OFFER_AT = 50000;

const PRICE_BANDS = [
  { id: 'u10', label: 'Under ₹10K', min: 0, max: 10000 },
  { id: '10-25', label: '₹10K–25K', min: 10000, max: 25000 },
  { id: '25-50', label: '₹25K–50K', min: 25000, max: 50000 },
  { id: '50-1l', label: '₹50K–1L', min: 50000, max: 100000 },
  { id: 'a1l', label: 'Above ₹1L', min: 100000, max: Infinity }
];
const bandById = id => PRICE_BANDS.find(b => b.id === id);

/* Quick chips per PLP (same as the app). Budget chips and Best Sellers are added on top of these. */
const SCEN = {
  all: { label: 'All Jewellery', base: p => p.kind !== 'giftcard', chips: [['Earrings', 'cat', 'Earrings'], ['Pendant', 'cat', 'Pendant'], ['Diamond', 'type', 'Diamond Jewellery'], ['22 KT', 'karat', '22']] },
  earrings: { label: 'Earrings', base: p => p.cat === 'Earrings', chips: [['Studs', 'style', 'Studs'], ['Hoops', 'style', 'Hoops'], ['Drops', 'style', 'Drops'], ['Jhumka', 'style', 'Jhumka'], ['18 KT', 'karat', '18'], ['Diamond Jewellery', 'type', 'Diamond Jewellery']] },
  rings: { label: 'Rings', base: p => p.cat === 'Ring', chips: [['Diamond', 'type', 'Diamond Jewellery'], ['Plain Gold', 'type', 'Gold Jewellery'], ['14 KT', 'karat', '14'], ['18 KT', 'karat', '18'], ['Women', 'shopFor', 'Women'], ['Unisex', 'shopFor', 'Unisex']] },
  silver: { label: 'Silver Jewellery', base: p => p.metal === 'Silver' && p.kind === 'fine', chips: [] },
  coins: { label: 'Coins', base: p => p.kind === 'coin', chips: [['Gold', 'metal', 'Gold'], ['Silver', 'metal', 'Silver'], ['24 KT', 'karat', '24'], ['22 KT', 'karat', '22'], ['1 GM', 'weight', '1 GM']] },
  giftcards: { label: 'Gift Cards', base: p => p.kind === 'giftcard', chips: [] },
  /* Live listings (pages-data.js): first 24 designs of each, in live order */
  bb: { label: 'Bracelets & Bangles', base: onPage('bb'), chips: [] },
  bracelets: { label: 'Bracelets', parent: 'bb', base: onPage('bracelets'), chips: [] },
  bangles: { label: 'Bangles', parent: 'bb', base: onPage('bangles'), chips: [] },
  np: { label: 'Necklaces & Pendants', base: onPage('np'), chips: [] },
  necklace: { label: 'Necklaces', parent: 'np', base: onPage('necklace'), chips: [] },
  pendants: { label: 'Pendants', parent: 'np', base: onPage('pendants'), chips: [] },
  mangalsutra: { label: 'Mangalsutra', base: onPage('mangalsutra'), chips: [] },
  collections: { label: 'Collections', base: onPage('collections'), chips: [] },
  gifting: { label: 'Gifting', base: onPage('gifting'), chips: [] }
};
const NAV = ['all', 'earrings', 'rings', 'bb', 'bracelets', 'bangles', 'np', 'necklace', 'pendants', 'mangalsutra', 'silver', 'collections', 'gifting', 'coins', 'giftcards'];

/* Facets mirror miabytanishq.com (30 Nov 2026): keys, titles, order and values come from facets.js per PLP. */
const FACETS = [
  { key: 'type', get: p => p.type }, { key: 'cat', get: p => p.cat }, { key: 'shopFor', get: p => p.shopFor },
  { key: 'karat', get: p => p.karat }, { key: 'metal', get: p => p.metal }, { key: 'style', get: p => p.style },
  { key: 'clarity', get: p => p.clarity }, { key: 'colour', get: p => p.colour }, { key: 'rsize', get: p => p.rsize },
  { key: 'weight', get: p => p.weight }
];
const FACET = {}; FACETS.forEach(f => { FACET[f.key] = f; });
const COLOURS = { 'Gold': 'linear-gradient(135deg,#F3DA96,#D4A848)', 'White and Rose': 'linear-gradient(135deg,#E3E3E8 50%,#F0BFAE 50%)', 'Yellow White and Rose': 'conic-gradient(#F3DA96 0 33%,#E3E3E8 0 66%,#F0BFAE 0)', 'Yellow': 'linear-gradient(135deg,#F3DA96,#D4A848)', 'Rose': 'linear-gradient(135deg,#F3CBBB,#D4927C)', 'White': 'linear-gradient(135deg,#FAFAFA,#D3D3D8)', 'Silver': 'linear-gradient(135deg,#FAFAFA,#C9C9CF)', 'Yellow and White': 'linear-gradient(135deg,#F3DA96 50%,#E3E3E8 50%)', 'Yellow and Rose': 'linear-gradient(135deg,#F3DA96 50%,#F0BFAE 50%)' };
const SORTS = [['best', 'Best Matches'], ['new', 'New Arrivals'], ['bestsellers', 'Best Sellers'], ['popular', 'Popularity'], ['asc', 'Price (Low To High)'], ['desc', 'Price (High to Low)'], ['discount', 'Discount']];
const BADGE = { Bestseller: ['Best Seller', 'best'], New: ['New', ''], Trending: ['Trending', ''] };
const RSIZES = ((LIVE.rings && LIVE.rings.groups.find(g => g.key === 'rsize')) || { vals: [] }).vals.map(v => v.v);

const karatChip = k => /^\d{1,2}$/.test(k) ? k + ' KT' : k;
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
/* Spec line = existing catalogue attributes only (Karatage + Metal Colour + Metal + Jewellery Type). No new data. */
/* Tile spec line, highlighted: karatage as a small gold-tint chip (silver tint for 925/999), a metal-colour swatch,
   and the stone in Mia pink ink. Same facts as specOf(), quieter than the price, easy to scan across a row. */
const DIA_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5h6L11 4.4 6 10.5 1 4.4z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M1 4.4h10M4.4 1.5 6 4.4l1.6-2.9M6 4.4v6.1" fill="none" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/></svg>';
function specHTML(p) {
  if (p.kind === 'giftcard') return '<p class="spec">Digital gift card</p>';
  if (p.kind === 'coin') return '<p class="spec">' + (p.weight ? '<span class="sp-m">' + esc(p.weight.replace(/\s*GM$/i, 'g')) + '</span>' : '') + '</p>';   /* coins: weight only, e.g. 5g */
  const k = p.karat, silver = p.metal === 'Silver', stone = p.type === 'Diamond Jewellery' ? 'Diamond' : p.type === 'Jewellery with Gemstones' ? 'Gemstone' : '';
  const kt = k ? '<span class="sp-kt' + (silver ? ' ag' : '') + '">' + esc(/^\d{1,2}$/.test(k) ? k + 'KT' : k) + '</span>' : '';
  let metal;
  if (silver) metal = k === '999' ? 'Fine silver' : 'Sterling silver';
  else if (p.kind === 'coin') return '<p class="spec">' + (p.weight ? '<span class="sp-m">' + esc(p.weight.replace(/\s*GM$/i, 'g')) + '</span>' : '') + '</p>';   /* coins: weight only, e.g. 5g */
  else metal = cap((p.colour && p.colour !== 'Gold' ? p.colour.toLowerCase() + ' ' : 'yellow ') + (p.metal === 'Platinum and Gold' ? 'platinum and gold' : 'gold'));
  const sw = COLOURS[silver ? 'Silver' : (p.colour && COLOURS[p.colour] ? p.colour : 'Yellow')];
  return '<p class="spec" aria-label="' + esc(specOf(p)) + '">' + kt + '<span class="sp-m"><i style="background:' + sw + '"></i>' + esc(metal) + '</span>' +
    (stone ? '<span class="sp-st">' + DIA_SVG + stone + '</span>' : '') + '</p>';
}
function specOf(p) {
  if (p.kind === 'giftcard') return 'Digital gift card';
  const k = p.karat, stone = p.type === 'Diamond Jewellery' ? 'Diamond' : p.type === 'Jewellery with Gemstones' ? 'Gemstone' : '';
  let metal;
  if (p.metal === 'Silver') metal = k === '999' ? '999 fine silver' : '925 sterling silver';
  else if (p.kind === 'coin') return (p.weight ? p.weight.replace(/gm$/i, 'g').replace(/ GM$/, ' g') + ' · ' : '') + (k ? k + 'KT gold' : 'Gold');
  else {
    const col = p.colour && p.colour !== 'Gold' ? p.colour.toLowerCase() + ' ' : '';
    metal = (k ? k + 'KT ' : '') + col + (p.metal === 'Platinum and Gold' ? 'platinum and gold' : 'gold');
  }
  return cap(metal) + (stone ? ' · ' + stone : '');
}
const priceOf = p => p.kind === 'giftcard' ? p.priceMin : p.price;
const wasOf = p => p.offer ? Math.round(p.price / (1 - p.offer.pct / (p.offer.type === 'flat' ? 100 : 400))) : null;
/* Sizes are variants: each size is its own SKU with its own gross weight and price (live: Tile-LowestGrossWeight).
   Products from the live listings carry p.sizes [{size, weight, price}] = the sizes in stock.
   Older sample rings: SAMPLE sizes (deterministic; “Only 1 left” = one size) with SAMPLE weights and prices. */
function sampleRingSizes(p) {
  const n = num(p.id);
  if (p.stock === 'low') return [RSIZES[n % RSIZES.length]];
  return RSIZES.filter((z, i) => (n + i) % 3 !== 0);
}
const GOLD_PER_G = 6500;   /* SAMPLE: price step per extra gram for the sample rings */
function variants(p) {
  if (!p || p.kind !== 'fine') return [];
  if (p.sizes && p.sizes.length) return p.sizes;
  if (p.cat !== 'Ring') return [];
  if (!p._v) {
    const zs = sampleRingSizes(p), base = 1.6 + (num(p.id) % 25) / 10, w = z => +(base + (parseFloat(z) - 15.6) * 0.21).toFixed(2), w0 = w(zs[0]);
    p._v = zs.map(z => ({ size: z, weight: w(z), price: Math.round(p.price + (w(z) - w0) * GOLD_PER_G), sample: true }));
  }
  return p._v;
}
const ringSizes = p => variants(p).map(v => v.size);
const needsSize = p => variants(p).length > 0;
const variantOf = (p, z) => variants(p).find(v => v.size === z) || null;
const unitPrice = (p, z) => { const v = z && variantOf(p, z); return v && v.price ? v.price : priceOf(p); };
const fmtWeight = w => w == null ? '' : Number(w).toFixed(2) + ' g';
/* Every size Mia sells for this kind of piece (the live Size filter of the matching listing), so sizes that are
   not in stock still show (as requestable). Same unit and shape (round / oval “a * b MM”) as the piece's own sizes. */
const SIZE_LISTING = { 'size-chart-rings': 'rings', 'size-chart-bangles': 'bangles', 'size-chart-bracelets': 'bracelets', 'size-chart-Mangalsutra': 'mangalsutra' };
function sizeRange(p) {
  const own = ringSizes(p); if (!own.length) return [];
  const key = SIZE_LISTING[p.sizeChart || (p.cat === 'Ring' ? 'size-chart-rings' : '')] || (/INCH/.test(own[0]) ? (p.cat === 'Mangalsutra' ? 'mangalsutra' : 'necklace') : null);
  const g = key && LIVE[key] && LIVE[key].groups.find(x => x.key === 'rsize');
  const unit = z => (String(z).match(/[A-Z]+$/) || [''])[0], oval = z => /\*/.test(z);
  const all = (g ? g.vals.map(v => v.v) : []).filter(z => unit(z) === unit(own[0]) && oval(z) === oval(own[0]) && !/^NA$/i.test(z));
  return Array.from(new Set(all.concat(own))).sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b));
}

/* SAMPLE store-level stock: 0 = not there, 1 = last piece, 2+ = in stock */
function stockAt(p, sid) {
  if (!p || p.kind === 'giftcard') return 0;
  const h = (num(p.id) * 7 + num(sid) * 13) % 10;
  if (p.stock === 'store') return h < 4 ? (h % 2) + 1 : 0;
  return h < 6 ? (h % 3) + 1 : 0;
}
function kmOf(s) {
  if (!state.loc) return Infinity;
  if (state.loc.pin.slice(0, 3) === '560') return s.km;
  return s.pincode.slice(0, 3) === state.loc.pin.slice(0, 3) ? 1.5 + (num(s.id) % 9) : 400 + num(s.id) * 37;
}
const storesWith = (p, nearOnly) => STORES.filter(s => stockAt(p, s.id) > 0 && (!nearOnly || kmOf(s) <= NEAR_KM)).sort((a, b) => kmOf(a) - kmOf(b));
const nearStores = () => state.loc ? STORES.filter(s => kmOf(s) <= NEAR_KM).sort((a, b) => kmOf(a) - kmOf(b)) : [];
function kmLabel(s) { const k = kmOf(s); return k < 300 ? (k < 10 ? k.toFixed(1) : Math.round(k)) + ' km' : s.city; }
const storeShort = s => s.name.replace('Mia · ', '');

/* ---------------- Bag storage (shared by the PLP tab and the bag tab, kept in sync via the storage event) ---------------- */
const BAG_KEY = 'mia-bag', BAG_PENDING = 'mia-bag-pending', BAG_ERROR = 'mia-bag-error';
function saveBag() { try { const v = JSON.stringify({ bag: state.bag, size: state.bagSize, amt: state.giftAmt || null }); if (localStorage.getItem(BAG_KEY) !== v) localStorage.setItem(BAG_KEY, v); } catch (e) { } }
function loadBag() { try { const v = JSON.parse(localStorage.getItem(BAG_KEY) || 'null'); if (v) return { bag: v.bag || {}, size: v.size || {}, amt: v.amt || null }; } catch (e) { } return { bag: {}, size: {}, amt: null }; }

/* ---------------- State ---------------- */
let state;
const emptyF = () => ({ type: new Set(), cat: new Set(), shopFor: new Set(), karat: new Set(), metal: new Set(), style: new Set(), clarity: new Set(), colour: new Set(), rsize: new Set(), weight: new Set(), price: null, storeOnly: false, inStock: false, onOffer: false });
function cloneF(f) { const o = {}; Object.keys(f).forEach(k => { o[k] = f[k] instanceof Set ? new Set(f[k]) : (f[k] && typeof f[k] === 'object' ? Object.assign({}, f[k]) : f[k]); }); return o; }
const RECENT_SAMPLE = () => ALL.filter(p => p.kind === 'fine' && p.stock !== 'store').slice(20, 26).map(p => p.id);
function fresh(keep) {
  const prev = state || {};
  state = {
    scen: 'all', sort: 'best', f: emptyF(), page: 1, rail: true, view: 'grid', sortOpen: false,
    wish: new Set(), bag: {}, bagSize: {}, lastAdded: null, interest: new Set(), sizeLeads: {},
    loggedIn: true, loc: LOC_DEFAULT, slow: false, error: false, moreFail: false, atcFail: false, storeApiFail: false, variant: 'a',
    store: null, storeLoading: false, storeError: false, storesLoaded: false, recentStores: ['s02'], storeLeads: {}, contact: null, checked: {},
    forceModule: null, showEspots: true, showBreakers: true, showStoreShop: true, railOpen: new Set(), railClosed: new Set(), railMore: new Set(), priceErr: null,
    recent: [], returningOn: true, perso: null, persoDismissed: false, broken: new Set(), loadingMore: false, exitShown: false, armedAt: Date.now(), atcBarOff: false, espotLabels: false, fbt: null, fbtList: null, smartChips: true
  };
  (keep || []).forEach(k => { if (k in prev) state[k] = prev[k]; });
  state.recent = state.returningOn ? RECENT_SAMPLE() : [];
  persoSeed(state.returningOn);
}

/* ---------------- Filtering ---------------- */
const live = () => state.store ? null : (LIVE[state.scen] || null);
const liveFor = () => LIVE[state.scen] || null;
const liveGroup = key => { const l = liveFor(); return l ? l.groups.find(g => g.key === key) : null; };
function base() { const b = ALL.filter(SCEN[state.scen].base); return state.store ? b.filter(p => stockAt(p, state.store) > 0) : b; }
function match(p, f, skip) {
  for (const fc of FACETS) {
    if (fc.key === skip) continue;
    const sel = f[fc.key]; if (!sel.size) continue;
    if (fc.key === 'rsize') { if (!needsSize(p) || !ringSizes(p).some(z => sel.has(z))) return false; continue; }   /* a ring matches if it's available in any picked size */
    if (!sel.has(fc.get(p))) return false;
  }
  if (skip !== 'price' && f.price) {
    const lo = p.kind === 'giftcard' ? p.priceMin : p.price, hi = p.kind === 'giftcard' ? p.priceMax : p.price;
    if (hi < f.price.min || lo > f.price.max) return false;
  }
  if (f.storeOnly && p.stock !== 'store') return false;
  if (f.onOffer && !isOfferItem(p)) return false;
  if (f.inStock && p.stock === 'store') return false;
  return true;
}
function results(f) {
  f = f || state.f;
  const list = base().filter(p => match(p, f));
  const pr = PAGE_RANK[state.scen], rank = (p, b) => p.badge === b ? 0 : 1, idx = p => pr && pr[p.id] != null ? pr[p.id] : 10000 + ALL.indexOf(p);   /* live order on the scraped listings */
  const by = {
    best: (a, b) => idx(a) - idx(b),
    new: (a, b) => rank(a, 'New') - rank(b, 'New') || idx(a) - idx(b),
    bestsellers: (a, b) => rank(a, 'Bestseller') - rank(b, 'Bestseller') || idx(a) - idx(b),
    popular: (a, b) => (a.stock === 'low' ? 0 : 1) - (b.stock === 'low' ? 0 : 1) || idx(a) - idx(b),
    asc: (a, b) => priceOf(a) - priceOf(b),
    desc: (a, b) => priceOf(b) - priceOf(a),
    discount: (a, b) => ((b.offer && b.offer.pct) || 0) - ((a.offer && a.offer.pct) || 0) || idx(a) - idx(b)
  }[state.sort];
  return list.sort(by);
}
function facetCounts(key, f) { const c = {}; base().forEach(p => { if (!match(p, f, key)) return; const v = FACET[key].get(p); if (v) c[v] = (c[v] || 0) + 1; }); return c; }
function baseValues(key) { const s = {}; base().forEach(p => { const v = FACET[key].get(p); if (v) s[v] = 1; }); return Object.keys(s); }
function appliedCount(f) { f = f || state.f; let n = 0; FACETS.forEach(fc => { n += f[fc.key].size; }); return n + (f.price ? 1 : 0) + (f.storeOnly ? 1 : 0) + (f.inStock ? 1 : 0) + (f.onOffer ? 1 : 0); }
const othersFiltered = (f, key) => FACETS.some(fc => fc.key !== key && f[fc.key].size) || (key !== 'price' && !!f.price) || (key !== 'avail' && (f.inStock || f.storeOnly)) || !!f.onOffer;
/* Count the shopper sees. The live snapshot is exact for: no filters or one facet group.
   Combinations come from the search API in production; the prototype falls back to its sample. */
function displayCount(f) {
  f = f || state.f;
  const l = live(), sample = results(f).length;
  if (!l) return sample;
  const groups = FACETS.filter(fc => f[fc.key].size);
  const other = (f.price ? 1 : 0) + (f.inStock ? 1 : 0) + (f.storeOnly ? 1 : 0) + (f.onOffer ? 1 : 0);
  if (!groups.length && !other) return l.count;
  if (groups.length === 1 && !other) {
    const g = liveGroup(groups[0].key); if (!g) return sample;
    let sum = 0, ok = true;
    f[groups[0].key].forEach(v => { const x = g.vals.find(y => y.v === v); if (!x || x.n == null) ok = false; else sum += x.n; });
    return ok ? sum : sample;
  }
  return sample;
}
const liveTotal = () => { const l = live(); return l ? l.count : base().length; };
function priceBounds() { const l = liveFor(); if (l && l.priceMax && !state.store) return { min: 0, max: l.priceMax }; let mx = 0; base().forEach(p => { mx = Math.max(mx, p.kind === 'giftcard' ? p.priceMax : p.price); }); return { min: 0, max: Math.ceil(mx / 1000) * 1000 }; }
const filterGroups = () => { const l = liveFor(); return l ? orderGroups(l.groups.filter(g => !RETIRED_GROUPS.has(g.key))) : []; };
/* Open by default: the page's most-used groups (merch.js) and any group with a selection, unless the shopper closed it. */
const groupOpen = (key, f) => state.railOpen.has(key) || (!state.railClosed.has(key) && (filterGroups().slice(0, OPEN_BY_DEFAULT).some(g => g.key === key) || groupCount(key, f || state.f) > 0));
function groupCount(key, f) { if (key === 'price') return f.price ? 1 : 0; if (key === 'avail') return (f.inStock ? 1 : 0) + (f.storeOnly ? 1 : 0); return f[key] ? f[key].size : 0; }
const hasFilters = () => base().length > 1 && filterGroups().length > 0;
function priceLabel(p) { return p.max === Infinity ? 'Above ' + short(p.min) : p.min ? short(p.min) + '–' + short(p.max).slice(1) : 'Under ' + short(p.max); }
const bagCount = () => Object.keys(state.bag).reduce((s, id) => s + state.bag[id], 0);
const bagTotal = () => Object.keys(state.bag).reduce((s, id) => s + (BYID[id].kind === 'giftcard' ? (state.giftAmt || 5000) : unitPrice(BYID[id], state.bagSize[id])) * state.bag[id], 0);
