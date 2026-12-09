/* Mia web PLP · grid: page render, section breakers, load more, toast */
'use strict';
const gridCols = () => parseInt(getComputedStyle($('#grid')).getPropertyValue('--cols'), 10) || (bp() === 'm' ? 2 : 4);
/* Batch size per breakpoint. Fixed per device so a ?page=N URL always holds the same products,
   and a multiple of every column count used at that width (2/1 · 3 · 3/4 · 4/5) so rows stay full. */
const PAGE_SIZE = { m: 24, t: 36, l: 48, d: 60 };
const sizeKey = () => innerWidth < 768 ? 'm' : innerWidth < 1024 ? 't' : innerWidth < 1280 ? 'l' : 'd';
const pageSize = () => PAGE_SIZE[sizeKey()];

function setPair() {
  const fine = ALL.filter(p => p.kind === 'fine' && p.stock !== 'store');
  for (let i = 0; i < fine.length; i++) for (let k = i + 1; k < fine.length; k++) {
    const a = fine[i], b = fine[k], w = a.name.split(' ').slice(0, 2).join(' ');
    if (a.cat !== b.cat && b.name.indexOf(w + ' ') === 0) return [a, b];
  }
  return null;
}
/* Section breakers: one job each. Eligibility is contextual; order is priority. Never before row 3. */
const MODULES = [
  { id: 'store', code: 'S01', name: 'Store near you', goal: 'Lead · store visit', ok: () => base().some(p => p.kind === 'fine') },
  { id: 'budget', code: 'S02', name: 'Shop by budget', goal: 'Conversion', ok: () => !state.f.price && filterGroups().some(g => g.key === 'price'), unfiltered: true },
  { id: 'set', code: 'S03', name: 'Complete the set', goal: 'AOV', ok: () => !!setPair() && !state.store },
  { id: 'plans', code: 'S04', name: 'Own it monthly', goal: 'Affordability', ok: () => results().some(p => p.kind === 'fine' && p.price >= 20000) },
  { id: 'exchange', code: 'S05', name: 'Gold exchange', goal: 'Lead · store visit', ok: () => base().some(p => p.metal === 'Gold') },
  { id: 'expert', code: 'S06', name: 'Talk to an expert', goal: 'Lead', ok: () => true },
  { id: 'recent', code: 'S07', name: 'Recently viewed', goal: 'Conversion', ok: () => !state.store && state.recent.length > 1, unfiltered: true },
  { id: 'gift', code: 'S08', name: 'Gifting shortcuts', goal: 'Conversion', ok: () => ['coins', 'giftcards'].indexOf(state.scen) < 0, unfiltered: true },
  { id: 'offer', code: 'S09', name: 'Spend-more offer', goal: 'AOV', ok: () => true },
  { id: 'promise', code: 'S10', name: 'The Mia promise', goal: 'Trust', ok: () => true }
];
function modShell(id, inner, cls) { return '<section class="full mod ' + (cls || '') + '" data-mod="' + id + '" aria-label="' + esc(MODULES.find(m => m.id === id).name) + '">' + inner + '</section>'; }
function moduleHTML(id) {
  switch (id) {
    case 'store': {
      if (state.store) {
        const st = STORE_BY[state.store];
        return modShell(id, '<p class="ov">' + ic('storefront', 'xs') + 'Visit the store</p><h3>See these in person at ' + esc(storeShort(st)) + '</h3><p class="d">Tell us when you’ll come in. We’ll keep your picks ready at the counter.</p><div class="acts"><button class="btn btn-primary btn-sm" data-act="lead" data-kind="visit">' + ic('event_available', 'sm') + 'Book a visit</button><button class="text-link" data-act="toast" data-msg="Opens directions in Maps">' + ic('directions', 'sm') + 'Directions</button></div>', 'store');
      }
      const near = nearStores().slice(0, 3);
      return modShell(id, '<div class="mod-split"><div><p class="ov">' + ic('storefront', 'xs') + 'Shop by store</p><h3>Try it on before you buy, at a Mia store</h3><p class="d">Pick a store to see only what’s on its shelves, then book a visit. We’ll keep your picks ready.</p>' +
        (near.length ? '<div class="pins">' + near.map(s => '<button class="pin" data-act="enter-store" data-sid="' + s.id + '">' + ic('location_on', 'xs') + '<b>' + esc(storeShort(s)) + '</b>' + kmLabel(s) + '</button>').join('') + '</div>' : '') +
        '<div class="acts"><button class="btn btn-primary btn-sm" data-act="store-search">Find a store</button></div></div>' +
        '<div class="art"><img src="' + ALL[3].imgs[1] + '" alt="" loading="lazy"></div></div>', 'store');
    }
    case 'budget': {
      const bands = PRICE_BANDS.slice(0, 4).map(b => {
        const n = base().filter(p => match(p, state.f, 'price') && priceOf(p) >= b.min && priceOf(p) < b.max).length;
        return n ? '<button class="budget" data-band="' + b.id + '"><b>' + b.label + '</b><small>' + plural(n, 'design') + '</small></button>' : '';
      }).join('');
      return modShell(id, '<p class="ov">Shop by budget</p><h3>What would you like to spend?</h3><div class="budget-grid">' + bands + '</div>');
    }
    case 'set': {
      const pr = setPair(), tot = pr[0].price + pr[1].price, both = state.bag[pr[0].id] && state.bag[pr[1].id];
      return modShell(id, '<div class="mod-split"><div><p class="ov">Complete the set</p><h3>' + esc(pr[0].name.split(' ').slice(0, 3).join(' ')) + ', made to be worn together</h3><p class="d">Matching pieces from the same collection.</p><div class="acts"><button class="btn ' + (both ? 'btn-soft' : 'btn-primary') + ' btn-sm" data-act="add-set">' + (both ? ic('check', 'sm') + 'Set in bag' : 'Add set · ' + inr(tot)) + '</button></div></div>' +
        '<div class="set-row">' + pr.map((p, i) => (i ? '<span class="plus">' + ic('add') + '</span>' : '') + '<button class="set-item" data-act="pdp" data-id="' + p.id + '"><img src="' + p.imgs[0] + '" alt="" loading="lazy"><b>' + esc(p.cat) + '</b><span>' + inr(p.price) + '</span></button>').join('') + '</div></div>');
    }
    case 'plans': {
      const hero = results().find(p => p.kind === 'fine' && p.price >= 20000), m = Math.round(hero.price / 10);
      return modShell(id, '<div class="mod-split"><div><p class="ov">Mia plans · sample</p><h3>Own this for ' + inr(m) + '/month</h3><p class="d">' + esc(hero.name) + '. Pay 9 monthly instalments of ' + inr(m) + ' and we add the 10th.</p><div class="acts"><button class="btn btn-primary btn-sm" data-act="toast" data-msg="Opens Mia plans with this design">Start a plan</button><button class="text-link" data-act="toast" data-msg="Explains how plans work">How it works' + ic('chevron_right', 'sm') + '</button></div></div>' +
        '<div class="art"><img src="' + hero.imgs[0] + '" alt="" loading="lazy"></div></div>');
    }
    case 'exchange':
      return modShell(id, '<p class="ov">Gold exchange</p><h3>Old gold, new design</h3><p class="d">Bring gold from any jeweller to a Mia store. We value it in front of you and put it towards anything here.</p><div class="acts"><button class="btn btn-primary btn-sm" data-act="lead" data-kind="exchange">Book a free valuation</button></div>');
    case 'expert':
      return modShell(id, '<div class="expert"><span class="avatar">' + ic('support_agent') + '</span><div><p class="ov">Mia experts · 10 am to 9 pm</p><h3>Can’t decide? Ask someone who knows</h3><p class="d">Sizes, styling, gifting: a jewellery expert will call you back.</p><div class="acts"><button class="btn btn-primary btn-sm" data-act="lead" data-kind="expert">' + ic('call', 'sm') + 'Request a call</button><button class="text-link" data-act="toast" data-msg="Opens WhatsApp chat">' + ic('chat', 'sm') + 'WhatsApp us</button></div></div></div>');
    case 'recent': {
      const rv = state.recent.map(id => BYID[id]).filter(Boolean);
      return modShell(id, '<p class="ov">Recently viewed</p><h3>Still thinking about these?</h3><div class="rail-mini">' + rv.map(p => '<button class="mini-card" data-act="pdp" data-id="' + p.id + '"><img src="' + p.imgs[0] + '" alt="" loading="lazy"><span>' + inr(priceOf(p)) + '</span><small>' + esc(p.name) + '</small></button>').join('') + '</div>');
    }
    case 'gift':
      return modShell(id, '<p class="ov">' + ic('redeem', 'xs') + 'Gifting</p><h3>Who’s it for?</h3><p class="d">Shortcuts into the filters you already have.</p><div class="gift-chips">' +
        [['For her', 'shopFor', 'Women'], ['For him', 'shopFor', 'Men'], ['Under ₹10K', 'band', 'u10'], ['₹10K–25K', 'band', '10-25']].filter(g => g[1] === 'band' || baseValues('shopFor').indexOf(g[2]) > -1)
          .map(g => '<button class="chip" data-act="gift-go" data-k="' + g[1] + '" data-v="' + g[2] + '">' + g[0] + '</button>').join('') +
        '<button class="chip ghost" data-act="go" data-scen="giftcards">' + ic('card_giftcard') + 'Gift card</button></div>');
    case 'offer': {
      const t = bagTotal(), left = Math.max(0, OFFER_AT - t), pct = Math.min(100, t / OFFER_AT * 100);
      return modShell(id, '<p class="ov">Offer · sample</p><h3>' + (left ? (t ? 'Add ' + inr(left) + ' more for a free silver charm' : 'Spend ' + inr(OFFER_AT) + ', get a free silver charm') : 'You’ve unlocked a free silver charm') + '</h3>' +
        '<div class="progress" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progress to offer"><span style="width:' + pct + '%"></span></div><p class="d">' + (t ? 'Bag ' + inr(t) + ' of ' + inr(OFFER_AT) : 'Applied automatically at checkout.') + '</p>');
    }
    case 'promise':
      return modShell(id, '<p class="ov">The Mia promise</p><div class="promise">' +
        [['verified', 'BIS hallmarked', 'Every gold piece'], ['diamond', 'Certified diamonds', 'Natural, graded'], ['currency_exchange', 'Lifetime exchange', 'On gold & diamonds'], ['storefront', 'Buy online, try in store', 'At any Mia store']].map(x => '<div>' + ic(x[0]) + '<b>' + x[1] + '</b><span>' + x[2] + '</span></div>').join('') + '</div>');
  }
  return '';
}
function eligibleModules() {
  const filtered = appliedCount() > 0;
  let list = MODULES.filter(m => m.ok() && !(filtered && m.unfiltered)).map(m => m.id);
  if (state.forceModule) list = [state.forceModule].concat(list.filter(x => x !== state.forceModule));
  return list;
}
function skeletons(k) { let s = ''; for (let i = 0; i < k; i++) s += '<div class="sk-tile" aria-hidden="true"><div class="sk img"></div><div class="sk l1"></div><div class="sk l2"></div><div class="sk l3"></div><div class="sk l4"></div></div>'; return s; }

function renderGrid(opts) {
  opts = opts || {};
  const grid = $('#grid'), tail = $('#grid-tail');
  grid.className = 'grid' + (state.view === 'one' ? ' one' : '');
  if (state.error) {
    grid.innerHTML = '<div class="state" role="alert"><span class="ic">' + ic('wifi_off') + '</span><h2>Couldn’t load designs</h2><p>Check your connection and try again. Your filters are saved.</p><div class="row"><button class="btn btn-primary btn-sm" data-act="retry">Try again</button></div></div>';
    tail.innerHTML = ''; return;
  }
  if (opts.skeleton) { grid.innerHTML = skeletons(Math.min(pageSize(), gridCols() * 2)); tail.innerHTML = ''; return; }
  if (state.store && state.storeError) {
    grid.innerHTML = '<div class="state" role="alert"><span class="ic">' + ic('store') + '</span><h2>Couldn’t open this store</h2><p>We couldn’t load ' + esc(STORE_BY[state.store].name) + '’s stock. Try again, or keep shopping online.</p><div class="row"><button class="btn btn-primary btn-sm" data-act="store-retry">Try again</button><button class="btn btn-secondary btn-sm" data-act="exit-store">Shop online</button></div></div>';
    tail.innerHTML = ''; return;
  }
  const res = results(), shown = res.slice(0, state.page * pageSize());
  if (!res.length) { grid.innerHTML = emptyHTML(); tail.innerHTML = ''; return; }
  grid.innerHTML = tilesHTML(shown, 0, shown.length);
  settleImages(grid); measureGrid(); placeFbt();
  renderTail(res.length, shown.length);
}
/* Grid plan: products + section breakers placed by layout.js (planGrid) for the live column count.
   Modules follow MODULE_RHYTHM (grid row 2, then after every 4 product rows); eSpots use their own anchor + size.
   Planned on the FULL result count, so loading another batch never moves what is already on screen,
   and a ?page=N URL always holds the same products. */
const liveCols = () => state.view === 'one' && bp() === 'm' ? 1 : gridCols();
const sizeBp = () => bp() === 'm' ? 'm' : bp() === 't' ? 't' : 'd';
function gridPlan(total) {
  const cols = liveCols(), mods = eligibleModules(), list = [];
  if (espotsOn()) ESPOTS.forEach(e => list.push({ id: e.id, kind: 'espot', ref: e, anchor: e.anchor, size: e.size, minRow: ESPOT_RULES.minRow }));
  rhythmRows(MODULE_RHYTHM.firstRow, MODULE_RHYTHM.everyRows, mods.length).forEach((row, k) => list.push({ id: 'mod-' + mods[k], kind: 'module', ref: mods[k], row, size: MODULE_RHYTHM.size, minRow: MODULE_RHYTHM.firstRow }));
  return planGrid(total, list, cols, sizeBp(), { minGapRows: ESPOT_RULES.minGapRows });
}
function breakerHTML(it) { return it.b.kind === 'module' ? moduleHTML(it.b.ref) : espotHTML(it.b.ref, 'grid', it); }
function tilesHTML(list, from, to) {
  const plan = gridPlan(results().length), size = pageSize();
  let html = '';
  plan.items.forEach(it => {
    if (it.type === 'b') { if (it.at >= from && it.at < to) html += breakerHTML(it); return; }
    const i = it.i; if (i < from || i >= to || !list[i]) return;
    html += tileHTML(list[i]).replace('<article class="tile', '<article' + (i % size === 0 ? ' data-page-start="' + (i / size + 1) + '"' : '') + ' class="tile');
  });
  return html;
}
/* Solo breakers (full width, tile-sized) need an explicit height: no product beside them sets the row height. */
function measureGrid() {
  const g = $('#grid'), t = g && g.querySelector('.tile'); if (!t) return;
  g.style.setProperty('--tile-h', t.offsetHeight + 'px'); g.style.setProperty('--row-gap', getComputedStyle(g).rowGap);
}
function emptyHTML() {
  const sc = SCEN[state.scen];
  if (state.store && !appliedCount()) {
    return '<div class="state"><span class="ic">' + ic('inventory_2') + '</span><h2>No ' + sc.label.toLowerCase() + ' at this store today</h2><p>' + esc(STORE_BY[state.store].name) + ' doesn’t have any on the shelf right now. Try another store or shop online.</p><div class="row"><button class="btn btn-primary btn-sm" data-act="store-search">Try another store</button><button class="btn btn-secondary btn-sm" data-act="exit-store">Shop online</button></div></div>';
  }
  /* Suggest the single removal that brings back the most designs */
  const chips = appliedChips(cloneF(state.f)); let best = null;
  appliedChips().forEach((c, i) => { const f2 = cloneF(state.f); appliedChips(f2)[i].rm(); const n = results(f2).length; if (n && (!best || n > best.n)) best = { i, n, label: c.label }; });
  return '<div class="state"><span class="ic">' + ic('search_off') + '</span><h2>No designs match all of these</h2><p>Try removing a filter. Your other choices stay as they are.</p><div class="row">' +
    (best ? '<button class="btn btn-primary btn-sm" data-rm="' + best.i + '">Remove “' + esc(best.label) + '” · ' + plural(best.n, 'design') + '</button>' : '') +
    '<button class="btn btn-secondary btn-sm" data-act="clear">Clear all filters</button></div>' +
    (chips.length ? '' : '') + '<div class="sugg"><p>Or talk to us. We’ll find it for you.</p><button class="text-link" data-act="lead" data-kind="expert">' + ic('support_agent', 'sm') + 'Ask a Mia expert</button></div></div>';
}
/* Tail = progress + the way to get more:
   mobile: auto-load batches 2 and 3 (sentinel), then a Load more button · tablet/desktop: Load more + page links. */
const AUTO_PAGES = 2;
const autoMode = () => bp() === 'm' && state.page <= AUTO_PAGES && !state.noAuto;
function renderTail(total, shown) {
  const tail = $('#grid-tail'), liveN = Math.max(displayCount(), total), size = pageSize(), pages = Math.ceil(total / size);
  const progress = '<p class="tail-count" id="tail-count">Showing ' + shown.toLocaleString('en-IN') + ' of ' + plural(liveN, 'design') + '</p><div class="bar" aria-hidden="true"><span style="width:' + Math.max(2, Math.round(shown / liveN * 100)) + '%"></span></div>';
  if (state.moreFail) { tail.innerHTML = '<div class="tail" role="alert">' + progress + '<p>Couldn’t load more designs. The ones above are still here.</p><button class="btn btn-secondary btn-sm" data-act="more-retry">Try again</button></div>'; return; }
  if (state.loadingMore) { tail.innerHTML = '<div class="tail" aria-busy="true">' + progress + '<div class="tail-load"><span class="spinner"></span>Loading more designs…</div></div>'; return; }
  if (shown < total) {
    const next = Math.min(size, total - shown);
    const more = autoMode()
      ? '<div class="tail-load" id="auto-sentinel"><span class="spinner"></span>Loading more as you scroll</div>'
      : '<a class="btn btn-secondary btn-sm" href="' + pageHref(state.page + 1) + '" rel="next" data-act="load-more">Show ' + next + ' more</a>';
    tail.innerHTML = '<div class="tail">' + progress + more + (bp() !== 'm' && pages > 1 ? pageLinks(pages) : '') + '</div>';
    if (autoMode()) armAuto();
    return;
  }
  tail.innerHTML = total > 8 ? '<div class="tail">' + progress + '<p class="end">You’ve seen them all</p><button class="text-link" data-act="top">' + ic('arrow_upward', 'sm') + 'Back to top</button>' + (bp() !== 'm' && pages > 1 ? pageLinks(pages) : '') + '</div>' : '';
}
/* Page links: real <a href="?page=k"> for crawlers and for people who like landmarks.
   In this load-more model, page k = batches 1…k loaded, scrolled to the start of batch k. */
function pageLinks(pages) {
  const cur = state.page, set = new Set([1, pages, cur - 1, cur, cur + 1].filter(k => k >= 1 && k <= pages)), ks = [...set].sort((a, b) => a - b);
  let html = '', prev = 0;
  ks.forEach(k => { if (k - prev > 1) html += '<span class="pg-gap" aria-hidden="true">…</span>'; html += '<a href="' + pageHref(k) + '" data-act="page" data-p="' + k + '"' + (k === cur ? ' aria-current="page" class="is-on"' : '') + '>' + k + '</a>'; prev = k; });
  return '<nav class="pages" aria-label="Jump to page">' + html + '</nav>';
}

function render(opts) {
  renderTop();
  renderCats(); renderHead(); renderToolbar(); renderApplied(); renderRail(); renderGrid(opts); renderPill(); renderCounts();
  if (!opts || !opts.skeleton) syncUrl();
  if (window.post) post({ type: 'state', toggles: toggles() });
}
function renderTop() {
  const t = $('#espot-top'); t.innerHTML = state.store ? '' : espotHTML(ESPOT_TOP, 'top'); t.hidden = !!state.store;
  if (!$('#trust').innerHTML) $('#trust').innerHTML = trustHTML();
}
function scrollToResults() {
  const y = $('#body').getBoundingClientRect().top + scrollY - $('#hdr').offsetHeight - $('#toolbar').offsetHeight - 8;
  if (scrollY > y) scrollTo({ top: Math.max(0, y), behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
}
let reloadT;
function applyAndReload() {
  state.page = 1; state.priceErr = null; state.moreFail = false;
  scrollToResults();
  renderHead(); renderToolbar(); renderApplied(); renderRail(); renderPill(); renderGrid({ skeleton: true });
  clearTimeout(reloadT); reloadT = setTimeout(() => render(), state.slow ? 900 : 220);
}

/* ---------------- Toast ---------------- */
let toastT;
const TONE_ICON = { success: 'check_circle', danger: 'remove_circle', warning: 'error', info: 'info' };
function toast(msg, o) {
  o = o || {}; const el = $('#toast'), tone = o.tone || 'neutral';
  const lead = o.thumb ? '<img class="thumb" src="' + o.thumb + '" alt="">' : o.icon === 'heart' ? heart(true) : o.icon === 'heart-off' ? heart(false) : (o.icon || TONE_ICON[tone]) ? ic(o.icon || TONE_ICON[tone], 'fill') : '';
  el.innerHTML = '<div class="toast tone-' + tone + '" role="' + (tone === 'danger' || tone === 'warning' ? 'alert' : 'status') + '">' + (lead ? '<span class="lead" aria-hidden="true">' + lead + '</span>' : '') + '<span class="msg">' + msg + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</span>' + (o.action ? '<button class="act' + (o.solid ? ' solid' : '') + '" data-toast-act>' + o.action + '</button>' : '') + '</div>';
  el.classList.toggle('lift', state.variant === 'b' && !$('#atc-bar').hidden);
  el.classList.add('is-on');
  const b = el.querySelector('[data-toast-act]'); if (b) b.onclick = () => { el.classList.remove('is-on'); o.fn && o.fn(); };
  clearTimeout(toastT); if (!o.persist) toastT = setTimeout(() => el.classList.remove('is-on'), o.ms || 4000);
}
const hideToast = () => $('#toast').classList.remove('is-on');
