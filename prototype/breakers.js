/* Section breakers · developer reference page (catalogue, rules, size table, simulator, config).
   Reads MODULES (grid.js), ESPOTS / MODULE_RHYTHM (merch.js) and planGrid (layout.js), so it never drifts from the PLP. */
'use strict';
fresh();

/* ---------------- Specs per breaker (what developers need beyond the render) ---------------- */
const SPEC = {
  budget: { shows: 'Price filter not applied and the page has a Price facet.', hides: 'When any filter is applied (needs the unfiltered range).', data: 'Price facet counts per band (from the search response).', cta: 'Band card applies the Price preset (pmin/pmax).', ev: 'module_click {band}' },
  set: { shows: 'A same-collection pair exists (different categories).', hides: 'Store mode.', data: 'Collection attribute on products.', cta: 'Add set (both pieces; ring size sheet if needed).', ev: 'set_add {ids, total}' },
  exchange: { shows: 'Listing has gold.', hides: 'Silver-only listings.', data: 'None (lead form).', cta: 'Book a free valuation → lead form.', ev: 'lead_submit {type: exchange}' },
  expert: { shows: 'Always eligible (lowest priority filler).', hides: '—', data: 'Expert availability.', cta: 'Request a call → lead · WhatsApp deep link.', ev: 'lead_submit {type: expert}' },
  recent: { shows: '2+ recently viewed products.', hides: 'Store mode; any filter applied.', data: 'Recently viewed (local storage / profile).', cta: 'Card → product page.', ev: 'module_click {sku}' },
  gift: { shows: 'All pages except Coins and Gift cards.', hides: 'Any filter applied.', data: 'Shop For + Price facets present on the page.', cta: 'Chips apply existing filters; Gift card opens that PLP.', ev: 'module_click {chip}' },
  offer: { shows: 'Listing has offer designs. First slot once an offer design is in the bag.', hides: 'No live offer.', data: 'Promotion engine: eligible SKUs, tiers (1 → 50%, 2+ → 100% off making), making charges; bag.', cta: 'Shop offer designs (On offer filter) · How it works (tier sheet).', ev: 'offer_view, offer_progress {items, tier}, offer_shop_click' },
  resume: { shows: 'Returning shopper with saved filters for this listing that still return designs.', hides: 'Any filter applied; dismissed this visit.', data: 'Last visit’s refinements per listing (profile / local storage).', cta: 'Show N designs (re-applies) · Not now.', ev: 'module_click {action}, perso_dismiss' },
  wishnews: { shows: 'Logged in and a saved piece is now on offer, dropped in price or down to 1 left.', hides: 'Logged out; store mode; no news.', data: 'Wishlist + price when saved + stock + offer eligibility.', cta: 'Add to bag on each row (max 3).', ev: 'module_click {sku, reason}' },
  picked: { shows: '3+ viewed products.', hides: 'Any filter applied; store mode.', data: 'Recently viewed → most-viewed category (one signal); designs from that category not yet viewed, in listing order.', cta: 'Card → product page.', ev: 'module_click {sku, position}' },
  insize: { shows: 'Ring size known (last picked), on All Jewellery or Rings, 3+ rings in that size.', hides: 'A size filter is already on.', data: 'Last size from the size step / bag; size stock.', cta: 'See all rings in my size (Rings + size filter).', ev: 'module_click {size}' },
  newsince: { shows: 'Returning shopper with 2+ new designs since the last visit.', hides: 'Any filter applied; store mode.', data: 'Last visit date + New arrivals, top viewed category first.', cta: 'See all new arrivals (sort: New Arrivals).', ev: 'module_click {sku}' }
};
const ESPOT_TYPES = [
  { code: 'E1', size: '1x1', name: 'eSpot · 1 tile', use: 'A product-sized story: new drop, collection teaser, influencer pick.' },
  { code: 'E2', size: '2x1', name: 'eSpot · 2 tiles wide', use: 'Campaign card beside products. Full width on mobile (solo).' },
  { code: 'E3', size: '2x2', name: 'eSpot · 2×2 hero', use: 'Hero moment inside the grid: launches, festive edits. Tablet/desktop.' },
  { code: 'E4', size: '3x1', name: 'eSpot · 3 tiles wide', use: 'Wide editorial card. Full row on tablet and desktop with filters open.' },
  { code: 'E5', size: '4x2', name: 'eSpot · 4×2 feature', use: 'Desktop showcase. Clamps to 3×2 with filters open and 2×2 on mobile.' },
  { code: 'E6', size: 'row', name: 'eSpot · full-row banner', use: 'Campaign hero across the row at the artwork’s own shape (live heroes: 1920×860 desktop, 640×968 mobile).' }
];

/* ---------------- Devices ---------------- */
const DEV = [
  { k: 'm', label: 'Mobile', sub: '390 · 2 col', w: 390 },
  { k: 'm1', label: 'Mobile list', sub: '390 · 1 col', w: 390, one: 1 },
  { k: 't', label: 'Tablet', sub: '820 · 3 col', w: 820 },
  { k: 'd3', label: 'Desktop', sub: 'filters open · 3 col', w: 1100, cols: 3 },
  { k: 'd4', label: 'Desktop', sub: 'filters hidden · 4 col', w: 1180, cols: 4 }
];
let dev = 'm';
function segHTML(list, cur, attr) { return list.map(d => '<button role="radio" aria-checked="' + (d.k === cur) + '" data-' + attr + '="' + d.k + '">' + d.label + '<small>' + d.sub + '</small></button>').join(''); }

/* ---------------- Catalogue ---------------- */
function frameSrc(q) { const d = DEV.find(x => x.k === dev); return 'breaker-view.html?' + q + (d.cols ? '&cols=' + d.cols : '') + (d.one ? '&one=1' : ''); }
function card(code, name, tag, rows, q, key) {
  const d = DEV.find(x => x.k === dev);
  return '<article class="card"><div class="meta"><p class="code">' + code + '<span>' + tag + '</span></p><h3>' + esc(name) + '</h3><dl>' + rows.map(r => '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl></div>' +
    '<div class="view" data-w="' + d.w + '"><iframe loading="lazy" title="' + esc(name) + ' preview" data-key="' + key + '" src="' + frameSrc(q + '&key=' + key) + '" style="width:' + d.w + 'px"></iframe></div></article>';
}
function renderCards() {
  $('#dev').innerHTML = segHTML(DEV, dev, 'dev');
  const cols = { m: 2, m1: 1, t: 3, d3: 3, d4: 4 }[dev], key = dev === 't' ? 't' : dev.startsWith('d') ? 'd' : 'm';
  let html = '<h3 class="grp">Content modules <span>full-width · row rhythm: grid row ' + MODULE_RHYTHM.firstRow + ', then after every ' + MODULE_RHYTHM.everyRows + ' product rows · priority = order below</span></h3>';
  html += MODULES.slice().sort((a, b) => modPrio(a) - modPrio(b)).map(m => { const s = SPEC[m.id] || {}; return card(m.code, m.name, m.goal, [['Shows when', s.shows], ['Hidden', s.hides], ['Data', s.data], ['Actions', s.cta], ['Track', s.ev]], 'mod=' + m.id, m.id); }).join('');
  html += '<h3 class="grp">eSpots <span>CMS image / banner · any product index · size per breakpoint</span></h3>';
  html += ESPOT_TYPES.map(e => {
    const plan = planGrid(cols * 6, [{ id: 'x', anchor: cols * 2, size: e.size }], cols, key, { minGapRows: 0 }), it = plan.items.find(i => i.type === 'b');
    const got = !it ? 'dropped' : it.banner ? 'full-row banner' : it.w + '×' + it.h + (it.solo ? ' · solo (fills the row)' : ' · beside products');
    return card(e.code, e.name, e.size === 'row' ? 'row' : e.size.replace('x', '×'), [['Use for', e.use], ['On this grid', got], ['Artwork', e.size === 'row' ? 'Live hero banners as they are (desktop ≈ 2.2:1, mobile ≈ 2:3), text and CTA inside the image. Nothing drawn on top.' : 'One image with its own text and CTA, cropped to fill (cover). Portrait artwork (≈ 2:3) fits 1×1 and 2×2; keep text and CTA away from the left/right 10%.'], ['Track', 'espot_view, espot_click {id, size, index}']], 'espot=' + e.size, 'e-' + e.code);
  }).join('');
  $('#cards').innerHTML = html;
  fitFrames();
}
function fitFrames() { document.querySelectorAll('.view').forEach(v => { const f = v.querySelector('iframe'), w = +v.dataset.w; v.style.maxWidth = w + 'px'; const s = Math.min(1, v.clientWidth / w); f.style.transform = 'scale(' + s + ')'; v.style.height = ((+f.dataset.h || 300) * s) + 'px'; }); }
addEventListener('message', e => {
  const m = e.data || {}; if (m.from !== 'breaker-view') return;
  const f = document.querySelector('iframe[data-key="' + m.key + '"]'); if (!f) return;
  f.dataset.h = m.h; f.style.height = m.h + 'px'; fitFrames();
});
addEventListener('resize', fitFrames);

/* ---------------- Rules + tables ---------------- */
const RULES = [
  ['Position', 'eSpots: “insert before product N” (product index, 0-based). Modules: a grid row (row 2, then after every 4 product rows). Breakers never count as products, so <code>?page=N</code> always holds the same products.'],
  ['Size', 'A tile footprint <b>W×H</b> (columns × rows of product tiles), set per breakpoint: <code>{ m: \'2x1\', t: \'2x1\', d: \'2x2\' }</code>. <code>row</code> = full-width banner with its own height.'],
  ['Clamp', 'Width = min(W, columns). List view (1 column) turns every breaker into a full-width, 1-row block.'],
  ['Solo height', 'If the breaker fills the row, no product beside it sets the row height, so it gets <code>H × tile height + gaps</code> (tile height is measured live).'],
  ['Snap forward', 'If it doesn’t fit in what’s left of the row (or its cells are taken), products keep flowing until it fits. It moves later by at most columns − 1 products. Never backwards, never reorders products, never leaves a hole. No CSS <code>dense</code> packing.'],
  ['Spacing', 'At least 1 full product row between two breakers, and never in row 1 (the first row is always products). A breaker that would break this waits, like rule 5.'],
  ['Tail', 'Only placed if enough products follow to fill the cells beside it plus one full row; otherwise dropped. A page never ends on a banner or a hole.'],
  ['Visibility', 'eSpots hide in store mode and when 2+ filters are applied. Modules marked “unfiltered” hide when any filter is applied; the rest stay. Modules are ranked by priority (personalised first); ineligible ones are skipped and the next one takes the slot.'],
  ['Re-plan', 'Same input → same output. Re-run on any column change: rotation, resize, filters panel open/closed, list/grid view. Plan on the FULL result count, so loading more never moves what is already on screen.']
];
function renderRules() {
  $('#rule-list').innerHTML = RULES.map(r => '<li><b>' + r[0] + '.</b> ' + r[1] + '</li>').join('');
  $('#col-table').innerHTML = '<thead><tr><th>Device</th><th>Width</th><th>Columns</th><th>Size key</th><th>Batch</th></tr></thead><tbody>' +
    [['Mobile', '< 768', '2 (1 in list view)', 'm', '24'], ['Tablet', '768–1023', '3', 't', '36'], ['Laptop', '1024–1279', '3 filters open · 4 hidden', 'd', '48'], ['Desktop', '≥ 1280', '3 filters open · 4 hidden', 'd', '60']]
      .map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody>';
  const sizes = ['1x1', '2x1', '2x2', '3x1', '3x2', '4x1', '4x2', 'row'], grids = [[1, 'm', 'Mobile list · 1'], [2, 'm', 'Mobile · 2'], [3, 't', 'Tablet · 3'], [3, 'd', 'Desktop, filters open · 3'], [4, 'd', 'Desktop, filters hidden · 4']];
  $('#size-table').innerHTML = '<thead><tr><th>Configured</th>' + grids.map(g => '<th>' + g[2] + '</th>').join('') + '</tr></thead><tbody>' + sizes.map(s => '<tr><th>' + (s === 'row' ? 'row (banner)' : s.replace('x', '×')) + '</th>' + grids.map(g => {
    const it = planGrid(g[0] * 8, [{ id: 'x', anchor: g[0] * 2, size: s }], g[0], g[1], { minGapRows: 0 }).items.find(i => i.type === 'b');
    if (!it) return '<td class="bad">dropped</td>';
    const txt = it.banner ? 'banner' : it.w + '×' + it.h, changed = !it.banner && it.req !== it.w + 'x' + it.h;
    return '<td class="' + (changed ? 'chg' : '') + '">' + txt + (it.solo && !it.banner ? ' <span class="pill">solo</span>' : '') + '</td>';
  }).join('') + '</tr>').join('') + '</tbody>';
}

/* ---------------- Simulator ---------------- */
const SIM_DEV = [{ k: 'm1', label: 'Mobile list', sub: '1 col', cols: 1, key: 'm' }, { k: 'm', label: 'Mobile', sub: '2 col', cols: 2, key: 'm' }, { k: 't', label: 'Tablet', sub: '3 col', cols: 3, key: 't' }, { k: 'd3', label: 'Desktop', sub: 'filters open · 3', cols: 3, key: 'd' }, { k: 'd4', label: 'Desktop', sub: 'filters hidden · 4', cols: 4, key: 'd' }];
let simDev = 'm', sim = [];
const SIZE_OPTS = ['1x1', '2x1', '2x2', '3x1', '3x2', '4x1', '4x2', 'row'];
function currentConfig() {
  return ESPOTS.map(e => ({ kind: 'espot', id: e.id, mode: 'index', pos: e.anchor, size: typeof e.size === 'object' ? Object.assign({}, e.size) : { m: e.size, t: e.size, d: e.size } }))
    .concat(rhythmRows(MODULE_RHYTHM.firstRow, MODULE_RHYTHM.everyRows, 4).map((r, k) => ({ kind: 'module', id: 'S0' + (k + 1), mode: 'row', pos: r, size: { m: 'row', t: 'row', d: 'row' } })));
}
const PRESETS = [
  ['Current PLP', () => currentConfig()],
  ['Two eSpots too close', () => [{ kind: 'espot', id: 'A', mode: 'index', pos: 4, size: { m: '2x1', t: '2x1', d: '2x1' } }, { kind: 'espot', id: 'B', mode: 'index', pos: 6, size: { m: '1x1', t: '1x1', d: '1x1' } }]],
  ['Wide on a small grid', () => [{ kind: 'espot', id: 'Hero', mode: 'index', pos: 5, size: { m: '4x2', t: '4x2', d: '4x2' } }]],
  ['Mid-row 2×2', () => [{ kind: 'espot', id: 'Hero', mode: 'index', pos: 7, size: { m: '2x2', t: '2x2', d: '2x2' } }]],
  ['Near the end', () => [{ kind: 'espot', id: 'Late', mode: 'index', pos: 54, size: { m: '2x2', t: '2x2', d: '2x2' } }]]
];
function renderSim() {
  const D = SIM_DEV.find(x => x.k === simDev), n = Math.max(4, Math.min(200, +$('#sim-n').value || 60));
  $('#sim-cols').innerHTML = segHTML(SIM_DEV, simDev, 'sim');
  $('#presets').innerHTML = '<span>Presets</span>' + PRESETS.map((p, i) => '<button class="chipb" data-preset="' + i + '">' + p[0] + '</button>').join('');
  $('#ed').innerHTML = '<thead><tr><th>Breaker</th><th>Position</th><th>Mobile</th><th>Tablet</th><th>Desktop</th><th></th></tr></thead><tbody>' + sim.map((b, i) => '<tr><td><span class="kind ' + b.kind + '">' + (b.kind === 'espot' ? 'eSpot' : 'Module') + '</span> ' + esc(b.id) + '</td>' +
    '<td><select data-i="' + i + '" data-f="mode"><option value="index"' + (b.mode === 'index' ? ' selected' : '') + '>before product</option><option value="row"' + (b.mode === 'row' ? ' selected' : '') + '>at row</option></select> <input type="number" min="0" data-i="' + i + '" data-f="pos" value="' + b.pos + '"></td>' +
    ['m', 't', 'd'].map(k => '<td><select data-i="' + i + '" data-f="size-' + k + '">' + SIZE_OPTS.map(s => '<option' + (b.size[k] === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td>').join('') +
    '<td><button class="x" data-del="' + i + '" aria-label="Remove">' + '<span class="ms">close</span></button></td></tr>').join('') + '</tbody>';
  const list = sim.map(b => ({ id: b.id, kind: b.kind, size: b.size, anchor: b.mode === 'index' ? b.pos : undefined, row: b.mode === 'row' ? b.pos : undefined, minRow: 1 }));
  const plan = planGrid(n, list, D.cols, D.key, { minGapRows: 1 });
  const g = $('#sim-grid'); g.style.setProperty('--c', D.cols);
  g.innerHTML = plan.items.map(it => it.type === 'p' ? '<div class="sc p" style="grid-row:' + (it.row + 1) + ';grid-column:' + (it.col + 1) + '">' + (it.i + 1) + '</div>' :
    '<div class="sc ' + (it.b.kind === 'espot' ? 'e' : 'm') + (it.notes.some(x => /snapped|moved/.test(x)) ? ' mv' : '') + '" style="grid-row:' + (it.row + 1) + ' / span ' + it.h + ';grid-column:' + (it.col + 1) + ' / span ' + it.w + '"><b>' + esc(it.id) + '</b><small>' + (it.banner ? 'row' : it.w + '×' + it.h) + ' · before P' + (it.at + 1) + '</small></div>').join('');
  const bs = plan.items.filter(i => i.type === 'b');
  $('#sim-notes').innerHTML = '<h4>What the engine did</h4><ul>' + bs.map(it => '<li><b>' + esc(it.id) + '</b>: asked ' + it.req.replace('x', '×') + ' ' + (it.b.anchor != null ? 'before P' + (it.b.anchor + 1) : 'at row ' + it.b.row) + ' → ' + (it.banner ? 'full-row banner' : it.w + '×' + it.h) + ', row ' + (it.row + 1) + ', col ' + (it.col + 1) + (it.notes.length ? '. <span class="warn">' + esc(it.notes.join('; ')) + '</span>' : '. As configured.') + '</li>').join('') +
    plan.dropped.map(d => '<li class="bad"><b>' + esc(d.id) + '</b>: dropped, ' + esc(d.why) + '</li>').join('') + (bs.length || plan.dropped.length ? '' : '<li>No breakers configured.</li>') + '</ul>';
}

/* ---------------- Content & look ---------------- */
function lookJSON(o) { return JSON.stringify(o, (k, v) => typeof v === 'function' ? '…/art.jpg (CMS image)' : v, 2); }
function renderLook() {
  const sample = {}; ['recent', 'exchange', 'newsince'].forEach(k => { sample[k] = BREAKER_CMS[k]; });
  $('#cms').textContent = '// one entry per breaker (S02–S15); all fields optional, defaults in code\n' + lookJSON(sample).replace(/\n}$/, ',\n  …\n}');
  $('#bgdoc').textContent = lookJSON({ gift: { title: 'Gifting', sub: 'Find a gift they’ll treasure', bg: '#FAEEEF', bgImage: { d: '…/gifting-bg-desktop.jpg', m: '…/gifting-bg-mobile.jpg' } } });
  $('#lookrules').innerHTML = [
    'Text fields: <b>title</b> = heading naming the section (≤ 32 chars, e.g. “Recently Viewed”), <b>sub</b> = static subheading that sparks the action (≤ 48, e.g. “Revisit Your Radiance”), <b>cta</b> (≤ 28). <code>{tokens}</code> such as {total}, {cat}, {size} are filled by the front end; the CMS form lists the tokens each breaker supports.',
    '<b>bg</b> (background colour): any light colour, set per breaker. The form offers the brand palette plus a free hex. Keep it light (body text contrast ≥ 7:1): copy and buttons are dark-on-light.',
    '<b>bgImage</b> (background image, optional): set per breaker, replaces the colour visually; the colour stays underneath and shows while the image loads. One image for desktop/tablet (<code>d</code>, ≈ 1600 × 500, wide) and one for mobile (<code>m</code>, ≈ 800 × 700); covers the whole breaker (cover, centred). Use soft, light, low-detail images (textures, satin, blush gradients) with no text in them: the heading, subheading, products and buttons sit on top. Remove the image to fall back to the colour.',
    '<b>accent</b>: subheading colour only, must pass 4.5:1 on its background. Buttons stay brand pink so the primary action never changes.',
    '<b>img</b>: art beside the copy on Gold exchange, Expert and Gifting (40% width desktop; on top at 2.4:1 on mobile). Product or lifestyle photo, subject centred, no text in the image. Different from bgImage: it sits beside the copy, not behind it.',
    'Track: module_view / module_click include the breaker id, so a colour or image change can be compared before / after.'
  ].map(s => '<li>' + s + '</li>').join('');
}

/* ---------------- Config ---------------- */
function renderConfig() {
  $('#schema').textContent = `{
  "page": "earrings",                       // category page / listing id
  "breakers": [
    {
      "id": "es-9kt",
      "type": "espot",                      // "espot" (CMS content) | "module" (built-in S02–S15)
      "placement": { "mode": "index", "index": 15 },   // before product 16 (0-based)
      "size": { "m": "2x1", "t": "2x1", "d": "2x2" },  // WxH in product tiles, or "row"
      "content": { "image": { "m": "…/9kt-m.jpg", "d": "…/9kt-d.jpg" },   // artwork incl. text + CTA
                   "alt": "Styling essentials in 9kt gold",
                   "link": "/9kt-gold-jewellery" },          // no text drawn on top
      "show": { "whenFiltered": false, "inStoreMode": false },
      "schedule": { "from": "2026-12-10", "to": "2027-01-05" },
      "priority": 10                        // tie-break when two land on the same index
    }
  ],
  "moduleRhythm": { "firstRow": 2, "everyRows": 4, "order": "by priority: offer-in-bag, resume, wishnews, picked, insize, newsince, recent, offer, budget, set, exchange, gift, expert" }
}`;
  $('#algo').innerHTML = [
    'Build the list: active eSpots (schedule, visibility) + one module per rhythm row, in priority order (skip ineligible modules).',
    'Read live columns from the grid (CSS --cols) and the size key (m / t / d).',
    'Run <code>planGrid(totalResults, breakers, columns, key)</code>. It returns products and breakers in DOM order, each breaker with its resolved w, h, solo flag and notes.',
    'Render in that order. Breakers: <code>grid-column: span w</code> (solo: <code>1 / -1</code>), <code>grid-row: span h</code>. Set <code>--tile-h</code> and <code>--row-gap</code> on the grid (measured) for solo heights.',
    'Load more: emit only items with product index in the new batch (breakers whose anchor is in the batch). Same plan, nothing above moves.',
    'Re-plan and re-render on column change (resize, rotation, filters panel, list view).',
    'Log <code>espot_view</code> once per breaker per session (IntersectionObserver, 50% visible).'
  ].map(s => '<li>' + s + '</li>').join('');
  $('#guards').innerHTML = [
    'Index ≥ number of columns × 1 (never row 1). The form shows the resulting row per device.',
    'Offer only sizes that make sense per breakpoint: mobile 1×1, 2×1, 2×2, row · tablet up to 3×2 · desktop up to 4×2.',
    'Warn when two breakers are less than one row apart (they will be moved).',
    'Require mobile and desktop artwork for anything 2× or wider. Solo blocks crop to the tile row height.',
    'Preview per device in the CMS with this simulator before publishing.'
  ].map(s => '<li>' + s + '</li>').join('');
}

/* ---------------- Events + boot ---------------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.dev) { dev = b.dataset.dev; renderCards(); }
  if (b.dataset.sim) { simDev = b.dataset.sim; renderSim(); }
  if (b.dataset.preset) { sim = PRESETS[+b.dataset.preset][1](); renderSim(); }
  if (b.dataset.del) { sim.splice(+b.dataset.del, 1); renderSim(); }
  if (b.dataset.add) { const k = b.dataset.add, n = sim.filter(x => x.kind === k).length + 1; sim.push(k === 'espot' ? { kind: 'espot', id: 'E-new' + n, mode: 'index', pos: 9, size: { m: '1x1', t: '2x1', d: '2x1' } } : { kind: 'module', id: 'S-new' + n, mode: 'row', pos: 4, size: { m: 'row', t: 'row', d: 'row' } }); renderSim(); }
});
document.addEventListener('change', e => {
  const t = e.target; if (t.id === 'sim-n') return renderSim();
  if (t.dataset.i == null) return; const b = sim[+t.dataset.i], f = t.dataset.f;
  if (f === 'mode') b.mode = t.value; else if (f === 'pos') b.pos = Math.max(0, +t.value || 0); else b.size[f.slice(5)] = t.value;
  renderSim();
});
sim = currentConfig();
renderCards(); renderRules(); renderSim(); renderConfig(); renderLook();
