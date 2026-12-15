/* Mia web PLP · render: header, toolbar, chips, rail, grid, tiles, pill */
'use strict';
let railDraft = null; // tablet drawer works on a draft; desktop rail applies live

/* Live category bar (desktop). Every category opens its prototype PLP; More Jewellery is outside this prototype. */
const HDR_CATS = [['Earrings', 'earrings'], ['Rings', 'rings'], ['Bracelets & Bangles', 'bb'], ['Necklaces & Pendants', 'np'], ['Mangalsutra', 'mangalsutra'], ['Silver Jewellery', 'silver'], ['Collections', 'collections'], ['Gifting', 'gifting'], ['More Jewellery']];
function renderCats() {
  $('#cats').innerHTML = HDR_CATS.map(c => c[1] ? '<button data-act="go" data-scen="' + c[1] + '"' + (state.scen === c[1] || SCEN[state.scen].parent === c[1] ? ' aria-current="page"' : '') + '>' + esc(c[0]) + '</button>' : '<button data-act="toast" data-msg="Opens ' + esc(c[0]) + ' (not part of this prototype)">' + esc(c[0]) + '</button>').join('');
  $('#hd-login-t').textContent = state.loggedIn ? 'Priya' : 'Login';
}

function renderHead() {
  const sc = SCEN[state.scen], n = appliedCount(), st = state.store && STORE_BY[state.store];
  document.title = sc.label + ' · Mia by Tanishq';
  $('#crumbs').innerHTML = '<button data-act="go" data-scen="all">Home</button>' + ic('chevron_right') + (state.scen === 'all' ? '<b>Jewellery</b>' : '<button data-act="go" data-scen="all">Jewellery</button>' + ic('chevron_right') + (sc.parent ? '<button data-act="go" data-scen="' + sc.parent + '">' + esc(SCEN[sc.parent].label) + '</button>' + ic('chevron_right') : '') + '<b>' + sc.label + '</b>');
  /* Sub-categories (as the live mega menu): Bracelets & Bangles → Bracelets · Bangles; Necklaces & Pendants → Necklaces · Pendants */
  const top = sc.parent || state.scen, kids = Object.keys(SCEN).filter(k => SCEN[k].parent === top), subEl = $('#subcats');
  subEl.hidden = !kids.length || !!state.store;
  subEl.innerHTML = kids.length ? ['<button data-act="go" data-scen="' + top + '"' + (state.scen === top ? ' aria-current="page"' : '') + '>All</button>'].concat(kids.map(k => '<button data-act="go" data-scen="' + k + '"' + (state.scen === k ? ' aria-current="page"' : '') + '>' + esc(SCEN[k].label) + '</button>')).join('') : '';
  $('#title').textContent = st ? sc.label + ' at ' + storeShort(st) : sc.label;
  let count;
  if (state.storeLoading) count = 'Loading designs…';
  else if (state.error) count = '';
  else {
    const shown = displayCount(), total = liveTotal();
    count = n ? shown.toLocaleString('en-IN') + ' of ' + plural(total, 'design') : plural(total, 'design');
  }
  const viewBtn = base().length > 1 && !state.error ? '<button class="view-btn" data-act="view" aria-label="' + (state.view === 'one' ? 'Show two per row' : 'Show one per row') + '">' + ic(state.view === 'one' ? 'grid_view' : 'view_agenda', 'sm') + '</button>' : '';
  $('#count').innerHTML = esc(count);
  $('#view-slot').innerHTML = viewBtn;
  /* Shop by store: one compact control, three states (entry · loading · in store) */
  const ctx = $('#store-ctx');
  if ((state.scen === 'giftcards' && !st) || state.showStoreShop === false) { ctx.innerHTML = ''; ctx.className = 'store-ctx'; return; }   /* CMS switch: Shop by store off */
  ctx.className = 'store-ctx' + (st ? ' is-store' : '');
  let title, sub, trail = '';
  if (st && state.storeLoading) { title = esc(st.name); sub = 'Loading store stock…'; trail = '<span class="spinner" style="margin-left:8px"></span>'; }
  else if (st) { title = esc(st.name); sub = 'Open till ' + st.close + (kmOf(st) < 300 ? ' · ' + kmLabel(st) : ''); trail = '<span class="sc-chg">Change</span>'; }
  else { title = 'Shop by store<i class="sc-short">Stores</i>'; sub = 'See what’s on the shelves near you'; trail = ic('chevron_right', 'sm'); }
  ctx.innerHTML = '<button class="sc-main" data-act="store-search"' + (st && state.storeLoading ? ' disabled' : '') + '><span class="sc-ic">' + ic('storefront', st ? 'sm fill' : 'sm') + '</span><span><b>' + title + '</b><small>' + sub + '</small></span>' + trail + '</button>' +
    (st && !state.storeLoading ? '<button class="sc-x" data-act="exit-store" aria-label="Exit store and shop online">' + ic('close', 'sm') + '</button>' : '');
}

/* Smart filters: per-category shortcuts from SMART (merch.js). Only chips that return designs are shown. */
function chipOn(c) {
  if (c[1] === 'sort') return state.sort === c[2];
  if (c[1] === 'band') { const b = bandById(c[2]); return !!(state.f.price && state.f.price.min === b.min && state.f.price.max === b.max); }
  if (c[1] === 'flag') return !!state.f[c[2]];
  return state.f[c[1]].has(c[2]);
}
function chipHas(c) {
  const b = base();
  if (c[1] === 'sort') return b.some(p => p.badge === 'Bestseller');
  if (c[1] === 'band') { const x = bandById(c[2]); return b.some(p => match(p, state.f, 'price') && priceOf(p) >= x.min && priceOf(p) < x.max); }
  if (c[1] === 'flag') return c[2] === 'storeOnly' ? b.some(p => p.stock === 'store') : true;
  return baseValues(c[1]).indexOf(c[2]) > -1;
}
function chipList() {
  if (base().length < 2) return [];
  if (state.smartChips === false) return [];
  return smartFor(state.scen).filter(c => chipHas(c) || chipOn(c)).map(c => ({ k: c[1], v: c[2], label: c[0], on: chipOn(c), icon: c[1] === 'sort' ? 'star' : c[1] === 'flag' ? 'storefront' : '' }));
}
function renderToolbar() {
  const tb = $('#toolbar'), b = bp(), n = appliedCount(), filters = hasFilters();
  const f = $('#tb-filter');
  if (!filters) f.hidden = true;
  else {
    f.hidden = false;
    const badge = n ? '<span class="n">' + n + '</span>' : '';
    if (b === 'd') f.innerHTML = state.rail ? ic('tune', 'sm') + 'Filters' + badge + '<span class="hide-lbl">Hide' + ic('chevron_left', 'xs') + '</span>' : ic('tune', 'sm') + 'Show filters' + badge;
    else f.innerHTML = ic('tune', 'sm') + 'Filters' + badge;
    f.setAttribute('aria-expanded', b === 'd' ? String(state.rail) : 'false');
    f.classList.toggle('is-open', b === 'd' && state.rail);
    f.style.width = b === 'd' && state.rail ? '' : 'auto';
  }
  const chips = chipList();
  $('#chips').innerHTML = chips.map((c, i) => c.sep ? '<span class="chip-sep" aria-hidden="true"></span>' :
    '<button class="chip' + (c.on ? ' is-on' : '') + '" data-chip="' + i + '" aria-pressed="' + c.on + '"' + (c.on ? ' aria-label="Remove ' + esc(c.label) + '"' : '') + '>' + (!c.on && c.icon ? ic(c.icon) : '') + esc(c.label) + (c.on ? ic('close', 'x') : '') + '</button>').join('');
  $('#chips')._list = chips;
  const cur = SORTS.find(s => s[0] === state.sort);
  $('#sort-dd').innerHTML = base().length > 1 ? '<button class="sort-btn' + (state.sortOpen ? ' is-open' : '') + (state.sort !== 'best' ? ' is-set' : '') + '" data-act="sort-toggle" aria-haspopup="listbox" aria-expanded="' + state.sortOpen + '"><span class="k">Sort:</span><b>' + cur[1] + '</b>' + ic(state.sortOpen ? 'expand_less' : 'expand_more', 'sm') + '</button>' +
    (state.sortOpen ? '<div class="sort-menu" role="listbox" aria-label="Sort by">' + SORTS.map(s => '<button role="option" aria-selected="' + (s[0] === state.sort) + '" class="' + (s[0] === state.sort ? 'is-on' : '') + '" data-sort="' + s[0] + '">' + s[1] + (s[0] === state.sort ? ic('check', 'sm') : '') + '</button>').join('') + '</div>' : '') : '';
  tb.hidden = (!chips.length && !filters && base().length < 2) || (b === 'm' && !chips.length);   // mobile toolbar = chips only (sort/filter live in the pill)
  requestAnimationFrame(chipArrows);
}
function chipArrows() {
  const c = $('#chips'); if (!c) return;
  const over = c.scrollWidth > c.clientWidth + 4, b = bp() !== 'm';
  $('.chips-arrow.l').hidden = !(b && over && c.scrollLeft > 4);
  $('.chips-arrow.r').hidden = !(b && over && c.scrollLeft + c.clientWidth < c.scrollWidth - 4);
  c.classList.toggle('at-end', !over || c.scrollLeft + c.clientWidth >= c.scrollWidth - 4);
}

function appliedChips(f) {
  f = f || state.f; const out = [];
  FACETS.forEach(fc => f[fc.key].forEach(v => out.push({ label: fc.key === 'karat' ? karatChip(v) : v, rm: () => f[fc.key].delete(v) })));
  if (f.price) out.push({ label: priceLabel(f.price), rm: () => { f.price = null; } });
  if (f.storeOnly) out.push({ label: 'Available only in store', rm: () => { f.storeOnly = false; } });
  if (f.onOffer) out.push({ label: 'On offer', rm: () => { f.onOffer = false; } });
  if (f.inStock) out.push({ label: 'Exclude Out Of Stock', rm: () => { f.inStock = false; } });
  return out;
}
let chipRemovers = [];
function renderApplied() {
  const a = appliedChips(); chipRemovers = a.map(x => x.rm);
  $('#applied').innerHTML = a.length ? a.map((x, i) => '<button class="achip" data-rm="' + i + '" aria-label="Remove ' + esc(x.label) + '">' + esc(x.label) + ic('close', 'xs') + '</button>').join('') + '<button class="clear-all" data-act="clear">Clear all</button>' : '';
}

/* ---------------- Facet bodies (shared by desktop rail, tablet drawer, mobile sheet) ---------------- */
function facetRows(key, f, ctx) {
  const g = liveGroup(key), lv = orderValues(key, !state.store && g ? g.vals : baseValues(key).sort().map(v => ({ v, n: null })));
  const sample = facetCounts(key, f), others = othersFiltered(f, key) || !!state.store;
  const vals = lv;
  const limit = ctx === 'rail' && !state.railMore.has(key) && vals.length > 8 ? 6 : Infinity;
  const selectedHidden = vals.slice(limit === Infinity ? vals.length : limit).filter(x => f[key].has(x.v));
  const shown = vals.slice(0, limit).concat(selectedHidden);
  let html = '';
  html += '<ul class="fopts">' + shown.map(x => {
    const on = f[key].has(x.v), dis = others && !on && !sample[x.v];
    const cnt = others ? (sample[x.v] && state.store ? sample[x.v] : '') : x.n != null ? x.n.toLocaleString('en-IN') : '';
    const sw = key === 'colour' ? '<span class="sw" style="background:' + (COLOURS[x.v] || '#eee') + '"></span>' : '';
    return '<li><button class="fopt' + (on ? ' is-on' : '') + '" data-facet="' + key + '" data-val="' + esc(x.v) + '" aria-pressed="' + on + '"' + (dis ? ' disabled' : '') + '><span class="box">' + (on ? ic('check') : '') + '</span>' + sw + '<span class="lbl">' + esc(x.v) + '</span><span class="cnt">' + cnt + '</span></button></li>';
  }).join('') + '</ul>';
  if (limit !== Infinity) html += '<button class="more-btn" data-act="more" data-key="' + key + '">Show all ' + lv.length + ic('expand_more', 'xs') + '</button>';
  else if (ctx === 'rail' && state.railMore.has(key)) html += '<button class="more-btn" data-act="more" data-key="' + key + '">Show fewer' + ic('expand_less', 'xs') + '</button>';
  return html;
}
function priceBody(f) {
  const bd = priceBounds(), pool = base().filter(p => match(p, f, 'price')), cur = f.price, err = state.priceErr;
  const bands = PRICE_BANDS.map(b => {
    const n = pool.filter(p => priceOf(p) >= b.min && priceOf(p) < b.max).length, on = !!(cur && cur.min === b.min && cur.max === b.max);
    return '<button class="chip' + (on ? ' is-on' : '') + '" data-band="' + b.id + '"' + (n || on ? '' : ' disabled') + ' aria-pressed="' + on + '">' + b.label + (on ? ic('close', 'x') : '') + '</button>';
  }).join('');
  const lo = err ? err.min : cur ? cur.min.toLocaleString('en-IN') : '', hi = err ? err.max : cur && cur.max !== Infinity ? cur.max.toLocaleString('en-IN') : '';
  return '<div class="bands">' + bands + '</div><div class="pr"><div><label for="pmin">Min</label><div class="inbox' + (err ? ' is-err' : '') + '"><span>₹</span><input id="pmin" data-price="min" inputmode="numeric" pattern="[0-9,]*" maxlength="11" autocomplete="off" placeholder="0" value="' + esc(lo) + '"></div></div><span class="to">to</span>' +
    '<div><label for="pmax">Max</label><div class="inbox' + (err ? ' is-err' : '') + '"><span>₹</span><input id="pmax" data-price="max" inputmode="numeric" pattern="[0-9,]*" maxlength="11" autocomplete="off" placeholder="' + bd.max.toLocaleString('en-IN') + '" value="' + esc(hi) + '"></div></div></div>' +
    (err ? '<p class="pr-err" role="alert">' + ic('error', 'xs') + esc(err.msg) + '</p>' : '') +
    '<button class="btn btn-soft btn-sm btn-block pr-apply" data-act="price-apply">Apply price</button>';
}
function toggleRow(flag, on, label, sub) { return '<button class="ftoggle" data-flag="' + flag + '" role="switch" aria-checked="' + on + '"><span class="lbl">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="switch' + (on ? ' on' : '') + '"></span></button>'; }
function groupBody(key, f, ctx) {
  if (key === 'price') return priceBody(f);
  /* Availability: store-only first (80% of Availability use in GA). The two options are mutually exclusive (events.js setFlag). */
  if (key === 'avail') return toggleRow('storeOnly', f.storeOnly, 'Available only in store', 'Pieces you can see and buy at a Mia store') + toggleRow('inStock', f.inStock, 'Exclude Out Of Stock', 'Hide pieces sold only in stores');
  return FACET[key] ? facetRows(key, f, ctx) : '';
}

function railF() { return railDraft || state.f; }
function renderRail() {
  const rail = $('#rail'), keep = rail.querySelector('.rail-scroll') ? rail.querySelector('.rail-scroll').scrollTop : rail.scrollTop;
  const f = railF(), gs = filterGroups(), drawer = rail.classList.contains('is-drawer');
  if (!hasFilters()) { rail.innerHTML = ''; $('#body').classList.add('rail-off'); return; }
  $('#body').classList.toggle('rail-off', !state.rail);
  const any = results(f).length, n = any ? displayCount(f) : 0, total = appliedCount(f);
  const groups = gs.map(g => {
    const c = groupCount(g.key, f), open = groupOpen(g.key, f);
    return '<div class="fg' + (open ? '' : ' is-closed') + '" data-g="' + g.key + '"><button class="fg-h" data-act="fg" data-key="' + g.key + '" aria-expanded="' + open + '">' + esc(g.title === 'weight' ? 'Weight' : g.title) + (c ? '<span class="n">' + c + '</span>' : '') + ic('expand_more', 'sm') + '</button>' +
      '<div class="fg-b">' + (c && !drawer ? '<button class="fg-clear" data-act="fg-clear" data-key="' + g.key + '">Clear</button>' : '') + groupBody(g.key, f, 'rail') + '</div></div>';
  }).join('');
  rail.innerHTML = '<div class="rail-head"><h2>Filters</h2>' + (total ? '<button class="btn btn-text" data-act="rail-clear">Clear all</button>' : '') + '<button class="s-x" data-act="close" aria-label="Close filters">' + ic('close', 'sm') + '</button></div>' +
    '<div class="rail-scroll">' + groups + (state.store ? '<p class="rail-note">' + ic('info', 'xs') + 'Counts show this store’s stock.</p>' : '') + '</div>' +
    '<div class="rail-foot"><button class="btn btn-primary btn-block" data-act="rail-apply"' + (any ? '' : ' disabled') + '>' + (any ? 'Show ' + plural(n, 'design') : 'No designs match') + '</button></div>';
  const sc = rail.querySelector('.rail-scroll'); if (drawer) sc.scrollTop = keep; else rail.scrollTop = keep;
}

/* ---------------- Mobile pill: one rule for every PLP ---------------- */
/* Mobile pill: Sort · two most-used filter groups on this page (GA) · Filter. Groups need 2+ values to earn a slot.
   Only Sort and Filter carry icons (the standard pair); filter-group slots are text-only labels. */
const PILL = { karat: [0, 'Karat'], type: [0, 'Type'], style: [0, 'Style'], cat: [0, 'Category'], metal: [0, 'Metal'], shopFor: [0, 'Shop for'], price: [0, 'Price'], colour: [0, 'Colour'] };
/* PILL_PIN (CMS, per PLP): choose the two quick filters shown outside the Filter sheet on mobile, e.g. Price instead of
   Type where shoppers shop by budget. Default (no pin) = the page's two most-used groups. A pinned group that isn't on
   the page (or has < 2 values) is skipped and the next most-used group fills the slot. */
const PILL_PIN = { bangles: ['karat', 'price'] };
function pillSlots() {
  const b = base(); if (b.length < 2) return [];
  const ok = g => PILL[g.key] && (g.key === 'price' || g.vals.length > 1), gs = filterGroups().filter(ok);
  const pin = (PILL_PIN[state.scen] || []).filter(k => gs.some(g => g.key === k));
  const quick = pin.concat(gs.map(g => g.key).filter(k => pin.indexOf(k) < 0)).slice(0, 2);
  return ['sort'].concat(quick, hasFilters() ? ['filter'] : []);
}
function renderPill() {
  const slots = pillSlots(), f = state.f, n = appliedCount();
  $('#pill').innerHTML = slots.map((s, i) => (i ? '<span class="sep" aria-hidden="true"></span>' : '') + (s === 'filter' ?
    '<button data-act="m-filter">' + ic('tune', 'sm') + 'Filter' + (n ? '<span class="n">' + n + '</span>' : '') + '</button>' : s === 'sort' ?
    '<button data-act="m-sort">' + ic('swap_vert', 'sm') + 'Sort' + (state.sort !== 'best' ? '<span class="dot" aria-label="applied"></span>' : '') + '</button>' :
    '<button data-act="m-q" data-key="' + s + '">' + PILL[s][1] + (groupCount(s, f) ? '<span class="dot" aria-label="applied"></span>' : '') + '</button>')).join('');
  $('#pill').classList.toggle('lift', state.variant === 'b' && !$('#atc-bar').hidden);
}

/* ---------------- Tiles ---------------- */
function priceHTML(p) {
  if (p.kind === 'giftcard') return '<div class="price"><span class="now">' + inr(p.priceMin) + '–' + inr(p.priceMax) + '</span></div>';
  const was = wasOf(p);
  return '<div class="price"><span class="now">' + inr(p.price) + '</span>' + (was ? '<span class="was">' + inr(was) + '</span>' + (p.offer.type === 'flat' ? '<span class="off">Flat ' + p.offer.pct + '% off</span>' : '<span class="off mk"><span class="pp">' + p.offer.pct + '% off on making charges</span></span>') : '') + '</div>';
}
function ctaHTML(p) {
  const q = state.bag[p.id] || 0, id = p.id;
  const hair = (label, act, aria) => '<button class="cta hair" data-act="' + act + '" data-id="' + id + '"' + (aria ? ' aria-label="' + aria + '"' : '') + '>' + label + '</button>';
  const solid = (label, act, aria) => '<button class="cta solid" data-act="' + act + '" data-id="' + id + '"' + (aria ? ' aria-label="' + aria + '"' : '') + '>' + ic('check', 'sm') + label + '</button>';
  if (p.stock === 'store') return state.interest.has(id) ? '<button class="cta done" data-act="pstores" data-id="' + id + '">' + ic('check_circle', 'sm') + 'Call requested</button>' : hair('I’m interested', 'pstores', 'I’m interested: see stores and request a call');
  if (p.kind === 'coin' && q) return '<div class="cta solid stepper" role="group" aria-label="Quantity in bag"><button data-act="dec" data-id="' + id + '" aria-label="Remove one">' + ic(q === 1 ? 'delete' : 'remove', 'sm') + '</button><output aria-live="polite">' + q + ' in bag</output><button data-act="inc" data-id="' + id + '" aria-label="Add one"' + (q >= MAX_MULTI ? ' disabled' : '') + '>' + ic('add', 'sm') + '</button></div>';
  if (p.kind === 'giftcard') return q ? solid('In bag · ' + q, 'add', q + ' in bag, add another') : hair('Choose amount', 'add');
  if (q) return solid(state.bagSize[id] ? 'In bag · ' + state.bagSize[id] : 'In bag', 'add', 'In your bag');
  return hair('Add to bag', 'add');
}
function storeLine(p) {
  if (p.kind === 'giftcard') return '';
  const only = p.stock === 'store', chk = state.checked[p.id];
  let label, cls = only ? ' only' : '', icon = 'storefront';
  if (state.store) { const q = stockAt(p, state.store); label = q === 1 ? 'Last piece at this store' : 'In stock at this store'; cls = q === 1 ? ' last' : ' here'; }
  else if (state.storeLeads[p.id]) { label = 'Visit booked · ' + storeShort(STORE_BY[state.storeLeads[p.id]]); cls = ' ok'; icon = 'event_available'; }
  else if (chk && !chk.error) { const n = chk.near.length; label = n ? 'In ' + n + ' store' + (n > 1 ? 's' : '') + ' near you' : chk.far.length ? 'In stores in other cities' : 'Not in stores right now'; cls += n ? ' checked' : ''; }
  else label = only ? 'Only in Mia stores' : 'Find in a store';
  return '<button class="store-line' + cls + '" data-act="pstores" data-id="' + p.id + '">' + ic(icon, only && !state.store ? 'fill' : '') + '<span>' + label + '</span></button>';
}
/* Broken or missing photo = the live site's placeholder: Mia wordmark on light pink, same 1:1 box. */
const IMG_MISSING = 'assets/img-missing.svg';
function imgSrc(p, i) { return state.broken.has(p.id) ? 'broken://' + p.id + i : p.imgs[i]; }
function tileHTML(p) {
  const store = p.stock === 'store', imgs = p.imgs.length ? p.imgs.slice(0, 4) : [null];   /* max 4 photos per tile */
  const slides = imgs.map((src, i) => src ? '<img src="' + imgSrc(p, i) + '" alt="' + (i ? '' : esc(p.name)) + '" loading="lazy" decoding="async">' : '<img src="' + IMG_MISSING + '" alt="' + esc(p.name) + '" class="is-in is-ph">').join('');
  const media = '<div class="media">' + ribbonOf(p) +
    '<div class="slides" data-slides="' + p.id + '" data-act="pdp" data-id="' + p.id + '">' + slides + '</div>' +
    (imgs.length > 1 ? '<button class="snav prev" data-act="slide" data-dir="-1" aria-label="Previous photo">' + ic('chevron_left') + '</button><button class="snav next" data-act="slide" data-dir="1" aria-label="Next photo">' + ic('chevron_right') + '</button>' : '') +
    (imgs.length > 1 ? '<div class="dots" aria-hidden="true">' + imgs.map((_, i) => '<i class="' + (i ? '' : 'on') + '"></i>').join('') + '</div>' : '') +
    (p.kind === 'fine' ? '<button class="similar" data-act="similar" data-id="' + p.id + '" aria-label="Find similar designs" title="Find similar designs">' + SIMILAR_SVG + '</button>' : '') + '</div>';
  let info = '<div class="info"><h3 class="name" title="' + esc(p.name) + '"><a href="#" data-act="pdp" data-id="' + p.id + '">' + esc(p.name) + '</a></h3>' + specHTML(p);
  if (!store) {
    info += priceHTML(p);
    if (p.stock === 'low' && p.kind === 'fine' && !state.store) info += '<p class="note-line urgency">' + ic('schedule') + 'Only 1 left</p>';
  } else info += '<p class="store-only">Price on request in store</p>';
  info += '<div class="tile-foot">' + storeLine(p) + '<div class="cta-row">' + ctaHTML(p) + (p.kind === 'giftcard' ? '' : wishHTML(p)) + '</div></div></div>';
  return '<article class="tile' + (store ? ' is-store' : '') + '" data-tile="' + p.id + '">' + media + info + '</article>';
}
function wishHTML(p) {
  const on = state.wish.has(p.id);
  return '<button class="wish' + (on ? ' on' : '') + '" data-act="wish" data-id="' + p.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from wishlist' : 'Save to wishlist') + '">' + heart(on) + '</button>';
}
function refreshTile(id) {
  const t = $('#grid [data-tile="' + id + '"]');
  if (t) { const os = t.querySelector('.slides'), left = os.scrollLeft, idx = +os.dataset.i || 0, tmp = document.createElement('div'); tmp.innerHTML = tileHTML(BYID[id]); const nt = tmp.firstChild; nt.style.animation = 'none'; t.replaceWith(nt); const ns = nt.querySelector('.slides'); ns.scrollLeft = left; if (idx) setSlide(ns, idx); settleImages(nt); }
  renderCounts(); renderHead(); if (window.refreshVisual) refreshVisual(); if (state.fbtList && state.fbtList.indexOf(id) > -1 && window.refreshFbt) refreshFbt();
}
function settleImages(root) { $$('.media img', root).forEach(img => { if (img.complete && img.naturalWidth) img.classList.add('is-in'); }); }
function renderCounts() {
  const w = state.wish.size, b = bagCount();
  $('#wish-count').textContent = w ? w + ' saved' : '';
  $('#bag-count').textContent = b; // live site always shows the count, including 0
}
