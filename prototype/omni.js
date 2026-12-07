/* Mia web PLP · omni (shop by store, product in store), leads, exit intent
   Backend contract this UI assumes:
     GET  /stores?q=            store master (name, address, pincode, city, state, hours, lat/lng), cached per session
     GET  /plp?…&storeId=       listing filtered to one store's stock (store mode)
     POST /store-availability   { sku, name, mobile, pincode, source } → { leadId, stores[{ storeId, km, stock }] }
     POST /store-visits         { leadId, storeId, slot }
     POST /store-transfers      { leadId, storeId }
     POST /leads                { type: expert | exchange | size | exit, name, mobile, … }
   The lead is created first; availability comes back in the same call, so a failed stock lookup never loses the lead. */
'use strict';
function hl(text, q) {
  if (!q) return esc(text);
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
}
function storeRow(s, q) {
  const on = state.store === s.id;
  return '<li><button class="store-row' + (on ? ' is-on' : '') + '" data-act="enter-store" data-sid="' + s.id + '"><span class="sr-ic">' + ic('storefront', 'sm') + '</span><span class="sr-t"><b>' + hl(s.name, q) + '</b><small>' + hl(s.area, q) + ', ' + hl(s.city, q) + ' ' + hl(s.pincode, q) + '</small><small class="meta">Open till ' + s.close + (kmOf(s) < 300 ? ' · ' + kmLabel(s) : '') + '</small></span>' + (on ? ic('check', 'sm') : ic('chevron_right', 'sm')) + '</button></li>';
}
function storeGroups(q) {
  q = (q || '').trim(); const ql = q.toLowerCase(), groups = [];
  if (!q) {
    if (!state.loc) groups.push({ html: '<button class="loc-row" data-act="use-loc">' + ic('my_location') + '<span><b style="color:var(--p)">Use my current location</b><small>See the stores closest to you</small></span></button>' });
    const rec = state.recentStores.map(id => STORE_BY[id]).filter(Boolean);
    if (rec.length) groups.push({ head: 'Recent', stores: rec });
    if (state.loc) groups.push({ head: 'Near ' + state.loc.label, stores: nearStores().filter(s => state.recentStores.indexOf(s.id) < 0) });
    return groups.filter(g => g.html || g.stores.length);
  }
  const used = {};
  const take = (h, list) => { list = list.filter(s => !used[s.id]); list.forEach(s => { used[s.id] = 1; }); if (list.length) groups.push({ head: h, stores: list }); };
  if (/^\d{3,6}$/.test(q)) {
    take('Pincode ' + q, STORES.filter(s => s.pincode.indexOf(q) === 0));
    if (q.length === 6) take('Close to ' + q, STORES.filter(s => s.pincode.slice(0, 3) === q.slice(0, 3)));
    return groups;
  }
  take('Stores', STORES.filter(s => s.name.toLowerCase().indexOf(ql) > -1 || s.area.toLowerCase().indexOf(ql) > -1));
  const cities = {}; STORES.forEach(s => { if (s.city.toLowerCase().indexOf(ql) === 0) (cities[s.city] = cities[s.city] || []).push(s); });
  Object.keys(cities).forEach(c => take('In ' + c + ' · ' + plural(cities[c].length, 'store'), cities[c]));
  const sts = {}; STORES.forEach(s => { if (s.state.toLowerCase().indexOf(ql) === 0) (sts[s.state] = sts[s.state] || []).push(s); });
  Object.keys(sts).forEach(c => take('In ' + c + ' · ' + plural(sts[c].length, 'store'), sts[c]));
  return groups;
}
function storeSkeleton(n) { let s = ''; for (let i = 0; i < n; i++) s += '<div class="sk-row" aria-hidden="true"><div class="sk dot"></div><div><div class="sk a"></div><div class="sk b"></div></div></div>'; return s; }
function storeResultsHTML(q) {
  if (!state.storesLoaded) return '<p class="sec-lbl">Loading stores</p>' + storeSkeleton(5);
  const g = storeGroups(q);
  if (!g.length) {
    const pin = /^\d{6}$/.test((q || '').trim());
    return '<div class="state" style="padding:24px 0"><h2>' + (pin ? 'No Mia store at ' + esc(q) + ' yet' : 'No stores match “' + esc(q) + '”') + '</h2><p>' + (pin ? 'Try your city instead. New stores open every month.' : 'Search by store name, 6-digit pincode, city or state.') + '</p><div class="row">' +
      ['Bengaluru', 'Mumbai', 'New Delhi', 'Chennai'].map(c => '<button class="chip" data-act="store-q" data-q="' + c + '">' + c + '</button>').join('') + '</div></div>';
  }
  return g.map(x => (x.head ? '<p class="sec-lbl">' + esc(x.head) + '</p>' : '') + (x.html || '<ul class="opts">' + x.stores.map(s => storeRow(s, (q || '').trim())).join('') + '</ul>')).join('');
}
function openStoreSearch(q, o) {
  o = o || {};
  sheetCtx = { kind: 'storesearch', q: q || '' };
  openOverlay(head('Shop by store', 'Pick a store to see only what’s on its shelves.') +
    '<div class="s-search"><div class="inbox">' + ic('search', 'sm') + '<input id="store-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Store, pincode, city or state" value="' + esc(sheetCtx.q) + '" aria-label="Search stores" autofocus>' + (sheetCtx.q ? '<button class="ibtn sm" data-act="store-q" data-q="" aria-label="Clear search">' + ic('cancel', 'sm fill') + '</button>' : '') + '</div></div>' +
    '<div class="s-body" data-body id="store-results" aria-live="polite">' + storeResultsHTML(sheetCtx.q) + '</div>', { label: 'Shop by store', full: true, noFocus: bp() === 'm' });
  if (!state.storesLoaded && !o.hold) later(() => { state.storesLoaded = true; if (sheetCtx && sheetCtx.kind === 'storesearch') $('#store-results').innerHTML = storeResultsHTML(sheetCtx.q); }, API_MS());
}
function setStoreQuery(q, keepFocus) {
  if (!sheetCtx || sheetCtx.kind !== 'storesearch') return;
  sheetCtx.q = q; const inp = $('#store-q'); if (inp.value !== q) inp.value = q;
  const box = inp.parentNode, cl = box.querySelector('.ibtn');
  if (q && !cl) box.insertAdjacentHTML('beforeend', '<button class="ibtn sm" data-act="store-q" data-q="" aria-label="Clear search">' + ic('cancel', 'sm fill') + '</button>');
  if (!q && cl) cl.remove();
  $('#store-results').innerHTML = storeResultsHTML(q);
  if (keepFocus) inp.focus();
}
/* Store mode: GET /plp?storeId= → skeleton while it loads, error if it fails */
function enterStore(sid, o) {
  o = o || {};
  state.store = sid; state.storeLoading = true; state.storeError = false;
  state.recentStores = [sid].concat(state.recentStores.filter(x => x !== sid)).slice(0, 3);
  state.f = emptyF(); state.page = 1; closeOverlay();
  scrollTo(0, 0); render({ skeleton: true });
  if (o.hold) return;
  later(() => {
    state.storeLoading = false;
    if (o.fail) { state.storeError = true; render(); return; }
    render(); toast('Showing ' + storeShort(STORE_BY[sid]) + ' stock', { tone: 'info', icon: 'storefront' });
  }, API_MS());
}
function exitStore() { state.store = null; state.storeError = false; state.f = emptyF(); state.page = 1; scrollTo(0, 0); render(); toast('Showing everything online', { tone: 'info', icon: 'language' }); }

/* ---- Product availability: details first → API → stores ---- */
const profile = () => state.loggedIn ? { name: 'Priya Sharma', phone: '98450 12345' } : { name: '', phone: '' };
function openProductStores(p, o) {
  o = o || {};
  const c = state.contact;
  if (c && !o.edit && !o.forceForm) return checkStores(p, o);
  const prof = c || profile();
  const data = o.data || { name: prof.name, phone: prof.phone, pin: (c && c.pin) || (state.loc ? state.loc.pin : ''), errs: {}, auto: !!(prof.name || state.loc) };
  sheetCtx = { kind: 'omni', step: 'form', id: p.id, data };
  const only = p.stock === 'store';
  const html = head(only ? 'I’m interested' : 'Find it in a store', only ? 'This piece is sold only in Mia stores. Share your details to see where it is, and a store expert will call you.' : 'See which Mia stores near you have this piece, so you can try it on.') +
    '<div class="s-body" data-body>' + mini(p, only ? 'Only in Mia stores' : inr(p.price)) +
    (data.auto ? '<p class="autofill">' + ic('auto_fix_high', 'xs') + 'Filled in from your ' + (state.loggedIn ? 'profile' : 'location') + '. Check and continue.</p>' : '') +
    '<div class="form">' + nameField('o-name', data.name, data.errs.name) + phoneField('o-phone', data.phone, data.errs.phone) +
    field('o-pin', 'Pincode', data.pin, { err: data.errs.pin, msg: 'Enter a valid 6-digit pincode', ph: '6-digit pincode', attrs: ' inputmode="numeric" autocomplete="postal-code" maxlength="6"', trail: '<button class="text-link" data-act="o-loc">' + ic('my_location', 'xs') + 'Locate me</button>' }) +
    '<p class="fine">By continuing, you agree that Mia may call you about this piece.</p></div></div>' +
    '<div class="s-foot"><button class="btn btn-primary" data-act="o-submit">' + (only ? 'Show stores & call me' : 'Show stores') + '</button></div>';
  $('#sheet').classList.contains('is-on') && o.inplace ? redraw(html) : openOverlay(html, { label: 'Find it in a store', noFocus: true });
}
function keepOmni() { ['name', 'phone', 'pin'].forEach(k => { const el = $('#o-' + k); if (el) sheetCtx.data[k] = el.value; }); }
function checkStores(p, o) {
  o = o || {};
  const c = state.contact, only = p.stock === 'store';
  sheetCtx = { kind: 'omni', step: 'loading', id: p.id };
  const html = head(only ? 'I’m interested' : 'Find it in a store') + '<div class="s-body" data-body>' + mini(p, only ? 'Only in Mia stores' : inr(p.price)) +
    '<div class="checking"><span class="spinner"></span><span>Checking Mia stores near <b>' + esc(c.pin) + '</b>…</span></div>' + storeSkeleton(3) + '</div>';
  $('#sheet').classList.contains('is-on') ? redraw(html) : openOverlay(html, { label: 'Find it in a store' });
  if (o.hold) return;
  later(() => {
    if (state.storeApiFail || o.fail) { state.checked[p.id] = { error: true }; if (only) state.interest.add(p.id); refreshTile(p.id); return showStores(p); }
    const near = storesWith(p, true), far = storesWith(p, false).filter(s => near.indexOf(s) < 0);
    state.checked[p.id] = { near, far };
    if (only) state.interest.add(p.id);
    refreshTile(p.id); showStores(p);
  }, API_MS());
}
function showStores(p) {
  const c = state.contact, r = state.checked[p.id], only = p.stock === 'store';
  sheetCtx = { kind: 'omni', step: 'results', id: p.id };
  const who = '<div class="who">' + ic('person', 'xs') + '<span>' + esc(c.name.split(' ')[0]) + ' · ' + esc(c.phone) + ' · ' + esc(c.pin) + '</span><button class="text-link" data-act="o-edit">Edit</button></div>';
  const rows = list => '<ul class="opts">' + list.map(s => {
    const q = stockAt(p, s.id);
    return '<li><div class="pstore"><span class="sr-t"><b>' + esc(s.name) + '</b><small>' + esc(s.area) + ', ' + esc(s.city) + '</small><small>Open till ' + s.close + ' · ' + kmLabel(s) + ' · <span class="' + (q === 1 ? 'last' : 'instock') + '">' + (q === 1 ? 'Last piece' : 'In stock') + '</span></small></span>' +
      '<span class="pstore-acts"><button class="round" data-act="toast" data-msg="Calls ' + s.phone + '" aria-label="Call ' + esc(s.name) + '">' + ic('call', 'sm') + '</button><button class="round" data-act="toast" data-msg="Opens directions in Maps" aria-label="Directions to ' + esc(s.name) + '">' + ic('directions', 'sm') + '</button></span></div></li>';
  }).join('') + '</ul>';
  const thanks = '<div class="banner ok">' + ic('check_circle', 'sm fill') + '<div><strong>Thanks, ' + esc(c.name.split(' ')[0]) + '</strong>A store expert will call you about this piece.</div></div>';
  let body, foot = '';
  if (r.error) {
    body = '<div class="banner ok">' + ic('check_circle', 'sm fill') + '<div><strong>Request saved</strong>A store expert will call you about this piece.</div></div><div class="state" style="padding:20px 0 8px"><h2>Couldn’t load stores</h2><p>We couldn’t check store stock just now. Your request is safe; try again to see the stores.</p><div class="row"><button class="btn btn-secondary btn-sm" data-act="o-retry" data-id="' + p.id + '">Try again</button></div></div>';
  } else if (r.near.length) {
    body = thanks + '<p class="sec-lbl">' + plural(r.near.length, 'store') + ' near ' + esc(c.pin) + '</p>' + rows(r.near);
    foot = '<div class="s-foot"><button class="btn btn-primary" data-act="lead" data-kind="visit-p" data-id="' + p.id + '">' + ic('event_available', 'sm') + 'Book a visit to try it on</button></div>';
  } else if (r.far.length) {
    body = thanks + '<div class="state" style="padding:16px 0 4px"><h2>Not at a store near you</h2><p>It’s at ' + plural(r.far.length, 'store') + ' in other cities. We can bring it to a store near you.</p></div><p class="sec-lbl">Other cities</p>' + rows(r.far.slice(0, 3));
    foot = '<div class="s-foot"><button class="btn btn-primary" data-act="lead" data-kind="transfer" data-id="' + p.id + '">' + ic('local_shipping', 'sm') + 'Bring it to a store near me</button></div>';
  } else {
    body = thanks + '<div class="state" style="padding:16px 0 4px"><h2>Not in stores right now</h2><p>' + (only ? 'Our expert will tell you when it’s back and help you reserve it.' : 'It isn’t on any store shelf today. You can still buy it online.') + '</p></div>';
    foot = only ? '' : '<div class="s-foot"><button class="btn btn-secondary" data-act="close">Continue shopping</button></div>';
  }
  redraw(head(only ? 'I’m interested' : 'Find it in a store') + '<div class="s-body" data-body>' + mini(p, only ? 'Only in Mia stores' : inr(p.price)) + who + body + '</div>' + foot);
}

/* ---- Leads. When contact is already known we only ask what’s new. ---- */
const LEADS = {
  'visit-p': { title: 'Book a visit', sub: 'Pick a store and a time. We’ll keep the piece ready for you.', store: 'checked', when: true, cta: 'Book visit', done: c => STORE_BY[c.store].name + ' will call to confirm your visit.' },
  transfer: { title: 'Bring it near me', sub: 'Choose a store. We’ll call when the piece is there.', store: 'near-all', cta: 'Request transfer', done: c => 'We’ll call you once it reaches ' + STORE_BY[c.store].name + '.' },
  visit: { title: 'Book a visit', sub: 'Tell us when you’ll come in. We’ll keep your favourites ready.', store: 'current', when: true, cta: 'Book visit', done: c => STORE_BY[c.store].name + ' will call to confirm your visit.' },
  exchange: { title: 'Free gold valuation', sub: 'Bring your old gold to a Mia store. We value it in front of you.', store: 'near-all', when: true, cta: 'Book valuation', done: c => STORE_BY[c.store].name + ' will call to confirm your valuation slot.' },
  expert: { title: 'Talk to an expert', sub: 'A Mia jewellery expert will call you back, 10 am to 9 pm.', when: true, whenOpts: ['Now', 'This evening', 'Tomorrow'], cta: 'Request a call', done: () => 'A Mia expert will call you at your chosen time.' }
};
function openLead(kind, pid, data) {
  const L = LEADS[kind], p = pid ? BYID[pid] : null, first = !data, known = state.contact;
  const stores = L.store === 'checked' ? state.checked[pid].near : L.store === 'current' ? [STORE_BY[state.store]] : (nearStores().length ? nearStores().slice(0, 5) : STORES.slice(0, 5));
  const prof = known || profile();
  data = data || { store: stores[0] && stores[0].id, when: L.when ? (L.whenOpts || ['Today', 'Tomorrow', 'This weekend'])[0] : null, name: prof.name, phone: prof.phone, errs: {}, askContact: !known };
  sheetCtx = { kind: 'lead', lead: kind, id: pid, data };
  const html = head(L.title, L.sub) + '<div class="s-body" data-body>' + (p ? mini(p, p.stock === 'store' ? 'Only in Mia stores' : inr(p.price)) : '') +
    (L.store && stores.length > 1 ? '<p class="sec-lbl">Store</p><ul class="opts" role="radiogroup" aria-label="Store">' + stores.map(s => { const on = data.store === s.id; return '<li><button class="opt" data-lead-store="' + s.id + '" role="radio" aria-checked="' + on + '"><span class="lbl">' + esc(storeShort(s)) + '<small>' + kmLabel(s) + ' · Open till ' + s.close + '</small></span><span class="radio' + (on ? ' on' : '') + '"></span></button></li>'; }).join('') + '</ul>' :
      (L.store && stores[0] ? '<p class="sec-lbl">Store</p><p>' + esc(stores[0].name) + ' · ' + kmLabel(stores[0]) + '</p>' : '')) +
    (L.when ? '<p class="sec-lbl">When</p><div class="bands">' + (L.whenOpts || ['Today', 'Tomorrow', 'This weekend']).map(w => '<button class="chip' + (data.when === w ? ' is-on' : '') + '" data-lead-when="' + w + '" aria-pressed="' + (data.when === w) + '">' + w + '</button>').join('') + '</div>' : '') +
    (data.askContact ? '<div class="form">' + nameField('g-name', data.name, data.errs.name) + phoneField('g-phone', data.phone, data.errs.phone) + '</div>' : '<div class="who" style="margin-top:16px">' + ic('person', 'xs') + '<span>' + esc(known.name) + ' · ' + esc(known.phone) + '</span></div>') +
    '</div><div class="s-foot"><button class="btn btn-primary" data-act="lead-submit">' + L.cta + '</button></div>';
  first ? openOverlay(html, { type: kind === 'expert' ? 'dialog' : 'panel', label: L.title, noFocus: true }) : redraw(html);
}
function keepLeadData() { const n = $('#g-name'), ph = $('#g-phone'); if (n) sheetCtx.data.name = n.value; if (ph) sheetCtx.data.phone = ph.value; }
function leadDone(kind, data) {
  redraw('<div class="success">' + ic('check_circle', 'fill') + '<h2>Thanks, ' + esc((data.name || 'there').split(' ')[0]) + '</h2><p>' + esc(LEADS[kind].done(data)) + '</p></div><div class="s-foot"><button class="btn btn-secondary" data-act="close">Done</button></div>');
}

/* ---- Exit intent: desktop only, once per session, ≥30 s on page, nothing added or saved ---- */
const EXIT_MS = 30000;
function exitEligible() {
  return bp() === 'd' && matchMedia('(hover:hover) and (pointer:fine)').matches && !state.exitShown && !overlayOpen() &&
    Date.now() - state.armedAt >= EXIT_MS && !bagCount() && !state.wish.size && !Object.keys(state.storeLeads).length && !state.contact;
}
function openExit(force) {
  if (!force && !exitEligible()) return;
  state.exitShown = true;
  try { sessionStorage.setItem('mia-exit', '1'); } catch (e) { }
  sheetCtx = { kind: 'exit' };
  const hero = results().find(p => p.kind === 'fine' && p.badge === 'Bestseller') || results()[0] || ALL[0];
  openOverlay('<div class="exit"><div class="art"><img src="' + hero.imgs[0] + '" alt=""><div class="tag"><b>' + esc(hero.name) + '</b>' + inr(priceOf(hero)) + ' · one of our best sellers</div></div>' +
    '<div class="cnt"><button class="s-x" data-act="close" aria-label="Close">' + ic('close', 'sm') + '</button><h2>Need a hand choosing?</h2><p>Three quick ways to find the one.</p><div class="exit-opts">' +
    '<button class="exit-opt primary" data-act="exit-go" data-to="expert"><span class="ic">' + ic('support_agent') + '</span><span><b>Talk to a Mia expert</b><small>Free styling help on a call, 10 am to 9 pm</small></span>' + ic('chevron_right') + '</button>' +
    '<button class="exit-opt" data-act="exit-go" data-to="store"><span class="ic">' + ic('storefront') + '</span><span><b>Try it on at a store near you</b><small>See what’s on the shelves, then book a visit</small></span>' + ic('chevron_right') + '</button>' +
    '<button class="exit-opt" data-act="exit-go" data-to="best"><span class="ic">' + ic('star') + '</span><span><b>See our best sellers</b><small>What other shoppers love most</small></span>' + ic('chevron_right') + '</button></div>' +
    '<button class="later" data-act="close">Keep browsing</button></div></div>', { type: 'dialog', wide: true, label: 'Need a hand choosing?' });
}
