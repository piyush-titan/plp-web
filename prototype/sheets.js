/* Mia web PLP · overlays: sheet/drawer/dialog, mobile filters, tablet drawer, size, gift card, login, similar, bag */
'use strict';
let sheetCtx = null, lastFocus = null, timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const API_MS = () => state.slow ? 1700 : 850;

/* type: 'panel' → right drawer on ≥768 · 'dialog' → centred on ≥768 · mobile is always a bottom sheet */
function openOverlay(html, o) {
  o = o || {};
  const s = $('#sheet'), m = bp() === 'm' ? 'bottom' : o.type === 'dialog' ? 'center' : 'right';
  if (!s.classList.contains('is-on')) lastFocus = document.activeElement;
  s.className = 'sheet is-on m-' + m + (o.full ? ' full' : '') + (o.wide ? ' wide' : '');
  s.firstElementChild.innerHTML = '<div class="grab" aria-hidden="true"></div>' + html;
  s.setAttribute('aria-label', o.label || 'Dialog');
  $('#scrim').classList.add('is-on'); document.body.classList.add('locked');
  $('#pill').classList.add('is-hidden'); hideMinibag();
  settleImages(s);
  requestAnimationFrame(() => { const f = s.querySelector('[autofocus]') || s.querySelector('.s-x, button, input'); if (f && !o.noFocus) f.focus({ preventScroll: true }); });
}
function redraw(html) {
  const s = $('#sheet'), body = s.querySelector('[data-body]'), st = body ? body.scrollTop : 0;
  s.firstElementChild.innerHTML = '<div class="grab" aria-hidden="true"></div>' + html;
  const nb = s.querySelector('[data-body]'); if (nb && !(sheetCtx && sheetCtx.jump)) nb.scrollTop = st;
  if (sheetCtx) sheetCtx.jump = false;
  settleImages(s);
}
const overlayOpen = () => $('#sheet').classList.contains('is-on') || $('#rail').classList.contains('is-drawer');
function closeOverlay() {
  clearTimers();
  const s = $('#sheet'); s.className = 'sheet'; s.firstElementChild.innerHTML = '';
  closeRailDrawer(true);
  $('#scrim').classList.remove('is-on'); document.body.classList.remove('locked');
  $('#pill').classList.remove('is-hidden');
  sheetCtx = null;
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}
function head(title, sub, extra) {
  return '<div class="s-head"><div><h2>' + title + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div><div class="acts">' + (extra || '') + '<button class="s-x" data-act="close" aria-label="Close">' + ic('close', 'sm') + '</button></div></div>';
}
const ctaLabel = n => n ? 'Show ' + plural(n, 'design') : 'No designs match';
function mini(p, sub) { return '<div class="mini-p">' + (p.imgs[0] ? '<img src="' + p.imgs[0] + '" alt="">' : '') + '<div><b>' + esc(p.name) + '</b><span>' + esc(sub || specOf(p)) + '</span></div></div>'; }
const field = (id, label, val, o) => { o = o || {}; return '<div class="field' + (o.err ? ' is-err' : '') + '"><label for="' + id + '">' + label + '</label><div class="inbox">' + (o.prefix ? '<span>' + o.prefix + '</span>' : '') + '<input id="' + id + '" value="' + esc(val) + '" placeholder="' + (o.ph || '') + '"' + (o.attrs || '') + '>' + (o.trail || '') + '</div><span class="err">' + o.msg + '</span></div>'; };
const nameField = (id, v, err) => field(id, 'Full name', v, { err, msg: 'Enter your name', ph: 'Your name', attrs: ' autocomplete="name"' });
const phoneField = (id, v, err) => field(id, 'Mobile number', v, { err, msg: 'Enter a valid 10-digit mobile number', ph: '10-digit number', prefix: '+91', attrs: ' inputmode="tel" autocomplete="tel-national" maxlength="11"' });
const validPhone = v => /^[6-9]\d{9}$/.test(String(v).replace(/\D/g, ''));

/* ---------------- Mobile: sort, quick sheets, two-pane filters ---------------- */
function openSort() {
  sheetCtx = { kind: 'sort' };
  openOverlay(head('Sort by') + '<div class="s-body"><ul class="opts" role="radiogroup" aria-label="Sort by">' + SORTS.map(s => {
    const on = state.sort === s[0];
    return '<li><button class="opt" role="radio" aria-checked="' + on + '" data-sort="' + s[0] + '"><span class="lbl">' + s[1] + '</span><span class="radio' + (on ? ' on' : '') + '"></span></button></li>';
  }).join('') + '</ul></div>', { label: 'Sort by' });
}
function openQuick(key, title) { sheetCtx = { kind: 'quick', key, title, f: cloneF(state.f) }; drawQuick(true); }
function drawQuick(first) {
  const c = sheetCtx, any = results(c.f).length, n = any ? displayCount(c.f) : 0;
  const html = head(c.title) + '<div class="s-body" data-body>' + groupBody(c.key, c.f, 'sheet') + '</div>' +
    '<div class="s-foot"><button class="btn btn-secondary" data-act="sheet-clear">Clear</button><button class="btn btn-primary" data-act="sheet-apply"' + (any ? '' : ' disabled') + '>' + ctaLabel(n) + '</button></div>' +
    (any ? '' : '<p class="s-hint">Widen the range or clear a filter to see designs.</p>');
  first ? openOverlay(html, { label: c.title }) : redraw(html);
}
function openFilters(group) { const gs = filterGroups(); sheetCtx = { kind: 'filter', f: cloneF(state.f), group: group || (gs[0] && gs[0].key) }; drawFilters(true); }
function drawFilters(first) {
  const c = sheetCtx, gs = filterGroups(), any = results(c.f).length, n = any ? displayCount(c.f) : 0, total = appliedCount(c.f);
  const rail = gs.map(g => { const k = groupCount(g.key, c.f); return '<button data-group="' + g.key + '" class="' + (g.key === c.group ? 'is-on' : '') + '" aria-current="' + (g.key === c.group) + '">' + esc(g.title === 'weight' ? 'Weight' : g.title) + (k ? '<span class="n">' + k + '</span>' : '') + '</button>'; }).join('');
  const html = head('Filters', null, total ? '<button class="btn btn-text" data-act="sheet-clear">Clear all</button>' : '') +
    '<div class="fpanes"><nav class="frail" aria-label="Filter groups">' + rail + '</nav><div class="fpane" data-body>' + groupBody(c.group, c.f, 'sheet') + '</div></div>' +
    '<div class="s-foot"><button class="btn btn-primary" data-act="sheet-apply"' + (any ? '' : ' disabled') + '>' + ctaLabel(n) + '</button></div>' +
    (any ? '' : '<p class="s-hint">This combination has no designs. Remove a filter to continue.</p>');
  first ? openOverlay(html, { full: true, label: 'Filters' }) : redraw(html);
}
const redrawCtx = () => { if (!sheetCtx) return; sheetCtx.kind === 'filter' ? drawFilters() : drawQuick(); };

/* ---------------- Tablet: rail becomes a left drawer with a draft + Apply ---------------- */
function openRailDrawer() {
  railDraft = cloneF(state.f); lastFocus = document.activeElement;
  $('#rail').classList.add('is-drawer'); $('#rail').setAttribute('role', 'dialog'); $('#rail').setAttribute('aria-modal', 'true');
  $('#scrim').classList.add('is-on'); document.body.classList.add('locked');
  renderRail(); requestAnimationFrame(() => { const x = $('#rail .s-x'); x && x.focus(); });
}
function closeRailDrawer(silent) {
  const r = $('#rail'); if (!r.classList.contains('is-drawer')) return;
  r.classList.remove('is-drawer'); r.removeAttribute('role'); r.removeAttribute('aria-modal'); railDraft = null;
  if (!silent) { $('#scrim').classList.remove('is-on'); document.body.classList.remove('locked'); }
  renderRail();
}

/* ---------------- Size + weight (rings, bangles, bracelets, mangalsutra, chains) ----------------
   Same job as the live tile overlay (Select Size → Confirm & Add to Bag), improved:
   · every size Mia sells is shown in one view; sizes not in stock look different and open a request form;
   · size and weight are tied: each in-stock size is one variant with its own gross weight and price, so picking
     a weight picks its size and vice versa, and the price follows;
   · the size guide opens inside the same sheet (no second modal), marks what this design has in stock and
     a row can be tapped to pick that size. */
const chartOf = p => p.sizeChart || (p.cat === 'Ring' ? 'size-chart-rings' : null);
const guideOf = p => (window.MIA_SIZE_GUIDES || {})[chartOf(p)] || null;
function openSize(p, preset) {
  preset = preset || {};
  const vs = variants(p);
  sheetCtx = { kind: 'size', id: p.id, size: preset.size || (vs.length === 1 ? vs[0].size : null), mode: preset.mode || 'pick', lead: preset.lead || { size: null, name: state.loggedIn ? 'Priya Sharma' : '', phone: state.loggedIn ? '98450 12345' : '', errs: {} } };
  drawSize(true);
}
/* Size-guide row ↔ size: compare in the size's own unit column (MM → diameter, CMS → cm, INCHES → inches). */
function guideRowSize(row, headRow, range) {
  const z0 = range[0] || '', unit = /INCH/i.test(z0) ? 'in' : /CMS/i.test(z0) ? 'cm' : 'mm';
  const col = headRow.findIndex(h => unit === 'in' ? /inch/i.test(h) : unit === 'cm' ? /^\s*cms?\s*$/i.test(h) : /diam|mm/i.test(h));
  if (col < 0) return null;
  const v = parseFloat(row[col]);
  return range.find(z => !/\*/.test(z) && Math.abs(parseFloat(z) - v) <= (unit === 'mm' ? 0.05 : 0.2)) || null;
}
function drawSize(first) {
  const c = sheetCtx, p = BYID[c.id], vs = variants(p), range = sizeRange(p), G = guideOf(p); let html;
  if (c.mode === 'pick') {
    const v = c.size && variantOf(p, c.size), ws = vs.filter(x => x.weight != null).slice().sort((a, b) => a.weight - b.weight), oos = range.length - vs.length;
    const sizeChip = z => {
      const iv = variantOf(p, z), on = c.size === z;
      return iv ? '<button class="chip sz' + (on ? ' is-on' : '') + '" data-size="' + esc(z) + '" role="radio" aria-checked="' + on + '">' + esc(z) + '</button>'
        : '<button class="chip sz sz-oos" data-act="size-req" data-z="' + esc(z) + '" aria-label="Size ' + esc(z) + ', not in stock. Request it">' + esc(z) + '<small>Request</small></button>';
    };
    html = head('Select size', vs.length === 1 ? 'One size in stock' + (oos ? '; any other size can be requested.' : '.') : 'Pick a size or a weight; they go together.') + '<div class="s-body" data-body>' +
      mini(p, inr(unitPrice(p, c.size)) + ' · ' + specOf(p)) +
      '<div class="sz-h"><p class="sec-lbl sz-g in"><i></i>In stock · ' + vs.length + '</p>' + (G ? '<button class="text-link" data-act="size-guide">' + ic('straighten', 'sm') + 'Size guide</button>' : '') + '</div>' +
      '<div class="sizes sz-in" role="radiogroup" aria-label="Sizes in stock">' + range.filter(z => variantOf(p, z)).map(sizeChip).join('') + '</div>' +
      (oos ? '<div class="sz-out-box"><p class="sec-lbl sz-g out"><i></i>Not in stock · tap to request</p><div class="sizes sz-out">' + range.filter(z => !variantOf(p, z)).map(sizeChip).join('') + '</div></div>' : '') +
      (ws.length ? '<div class="sz-h"><p class="sec-lbl">Weight</p><span class="sz-tie">' + ic('link', 'xs') + 'Changes with size</span></div>' +
        '<div class="sizes sz-w" role="radiogroup" aria-label="Weight">' + ws.map(x => { const on = c.size === x.size; return '<button class="chip sz' + (on ? ' is-on' : '') + '" data-size="' + esc(x.size) + '" role="radio" aria-checked="' + on + '" aria-label="' + fmtWeight(x.weight) + ', size ' + esc(x.size) + '">' + fmtWeight(x.weight) + '<small>' + esc(x.size) + '</small></button>'; }).join('') + '</div>' : '') +
      (v ? '<p class="sz-sum" aria-live="polite">Size <b>' + esc(v.size) + '</b>' + (v.weight != null ? ' · <b>' + fmtWeight(v.weight) + '</b>' : '') + ' · <b>' + inr(unitPrice(p, v.size)) + '</b></p>' : '') + '</div>' +
      '<div class="s-foot"><button class="btn btn-primary" data-act="size-add"' + (v ? '' : ' disabled') + '>' + (v ? 'Add to bag · ' + inr(unitPrice(p, v.size)) : 'Select a size') + '</button></div>';
  } else if (c.mode === 'guide') {
    const rows = G.table ? G.table.rows : [];
    html = head(G.title || 'Size guide', G.category || '') + '<div class="s-body sg" data-body>' +
      (G.measureTitle ? '<p class="sec-lbl">' + esc(G.measureTitle) + '</p>' : '') +
      '<ol class="sg-steps">' + G.steps.map((st, i) => '<li>' + (st.img ? '<img src="' + st.img + '" alt="" loading="lazy">' : '') + '<span><b>' + (i + 1) + '</b>' + esc(st.text) + '</span></li>').join('') + '</ol>' +
      (G.table ? '<table class="sg-t"><thead><tr>' + G.table.head.map(h => '<th>' + esc(cap(h.toLowerCase())) + '</th>').join('') + '<th>This design</th></tr></thead><tbody>' +
        rows.map(r => { const z = guideRowSize(r, G.table.head, range), iv = z && variantOf(p, z), on = z && c.size === z;
          const st = !z ? '<span class="sg-na">—</span>' : iv ? '<button class="sg-in" data-act="sg-pick" data-z="' + esc(z) + '">' + (on ? ic('check', 'xs') + 'Selected' : 'In stock' + (iv.weight != null ? ' · ' + fmtWeight(iv.weight) : '')) + '</button>' : '<button class="sg-req" data-act="size-req" data-z="' + esc(z) + '">Request</button>';
          return '<tr' + (on ? ' class="is-on"' : iv ? ' class="is-in"' : '') + '>' + r.map(cell => '<td>' + esc(cell) + '</td>').join('') + '<td>' + st + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
      (G.note ? '<p class="inline-note">' + ic('info', 'sm') + esc(G.note) + '</p>' : '') + '</div>' +
      '<div class="s-foot"><button class="btn btn-secondary" data-act="size-back">' + ic('chevron_left', 'sm') + 'Back to sizes</button></div>';
  } else if (c.mode === 'lead') {
    const L = c.lead, miss = range.filter(z => !variantOf(p, z));
    html = head('Request a size', 'We’ll check our stores and workshop, then call you within 24 hours.') + '<div class="s-body" data-body>' + mini(p) +
      '<p class="sec-lbl">Size you need</p><div class="sizes' + (L.errs.size ? ' is-err' : '') + '" role="radiogroup" aria-label="Size you need">' + miss.map(z => '<button class="chip' + (L.size === z ? ' is-on' : '') + '" data-lsize="' + esc(z) + '" role="radio" aria-checked="' + (L.size === z) + '">' + esc(z) + '</button>').join('') + '</div>' +
      (L.errs.size ? '<p class="pr-err">' + ic('error', 'xs') + 'Choose the size you need</p>' : '') +
      '<div class="form">' + nameField('l-name', L.name, L.errs.name) + phoneField('l-phone', L.phone, L.errs.phone) + '</div>' +
      '<button class="text-link" data-act="size-back" style="margin-top:14px">' + ic('chevron_left', 'sm') + 'Back to sizes in stock</button></div>' +
      '<div class="s-foot"><button class="btn btn-primary" data-act="size-lead-submit">' + ic('call', 'sm') + 'Request a call</button></div>';
  } else {
    html = '<div class="success">' + ic('check_circle', 'fill') + '<h2>Request sent</h2><p>We’ll call you within 24 hours about size ' + esc(c.lead.size) + ' in ' + esc(p.name) + '.</p></div><div class="s-foot"><button class="btn btn-secondary" data-act="close">Done</button></div>';
  }
  first ? openOverlay(html, { type: 'dialog', label: c.mode === 'guide' ? 'Size guide' : 'Select size' }) : redraw(html);
}

/* ---------------- Gift card amount ---------------- */
function openGift(p, data) {
  sheetCtx = Object.assign({ kind: 'gift', id: p.id, amt: 5000, custom: '', qty: 1 }, data || {});
  drawGift(true);
}
function drawGift(first) {
  const c = sheetCtx, amts = [1000, 2000, 5000, 10000, 25000];
  const amount = c.custom ? Number(String(c.custom).replace(/\D/g, '')) : c.amt, valid = amount >= 1000 && amount <= 100000;
  const html = head('Choose amount', 'Delivered instantly by email or WhatsApp.') + '<div class="s-body" data-body>' +
    '<div class="bands">' + amts.map(a => { const on = !c.custom && c.amt === a; return '<button class="chip' + (on ? ' is-on' : '') + '" data-amt="' + a + '" aria-pressed="' + on + '">' + inr(a) + '</button>'; }).join('') + '</div>' +
    field('gc-amt', 'Or enter an amount', c.custom, { err: c.custom && !valid, msg: 'Enter an amount between ₹1,000 and ₹1,00,000', ph: '1,000 to 1,00,000', prefix: '₹', attrs: ' inputmode="numeric" data-gc-custom' }) +
    '<div class="lead-row"><span>Quantity</span><div class="cta solid stepper" style="width:140px;height:40px"><button data-gc-qty="-1" aria-label="Fewer"' + (c.qty <= 1 ? ' disabled' : '') + '>' + ic('remove', 'sm') + '</button><output>' + c.qty + '</output><button data-gc-qty="1" aria-label="More"' + (c.qty >= MAX_MULTI ? ' disabled' : '') + '>' + ic('add', 'sm') + '</button></div></div>' +
    '</div><div class="s-foot"><button class="btn btn-primary" data-act="gift-add"' + (valid ? '' : ' disabled') + '>' + (valid ? 'Add to bag · ' + inr(amount * c.qty) : 'Enter a valid amount') + '</button></div>';
  first ? openOverlay(html, { type: 'dialog', label: 'Choose amount' }) : redraw(html);
  if (c.focus) { const i = $('#gc-amt'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); c.focus = false; }
}

function openLogin(pendingId) {
  sheetCtx = { kind: 'login', pending: pendingId };
  openOverlay('<div class="s-head"><div></div><div class="acts"><button class="s-x" data-act="close" aria-label="Close">' + ic('close', 'sm') + '</button></div></div><div class="success" style="padding-top:0"><span class="big-heart">' + heart(true) + '</span><h2>Save it for later</h2><p>Log in to keep your favourites on every device and hear about price drops first.</p></div>' +
    '<div class="s-foot" style="flex-direction:column"><button class="btn btn-primary" data-act="login">Log in with mobile number</button><button class="btn btn-text" data-act="close" style="align-self:center">Not now</button></div>', { type: 'dialog', label: 'Log in to save' });
}

/* ---------------- Similar designs (Mia visual search) ---------------- */
function similarPool(p) { return ALL.filter(x => x.id !== p.id && x.cat === p.cat && x.kind === 'fine' && x.stock !== 'store').sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 8); }
/* Similar designs = visual search seeded with this product (visual.js). */
function openSimilar(p, o) { openVisual({ product: p, hold: o && o.hold }); }

/* ---------------- Bag: add, post-add feedback (A: mini-bag / toast · B: sticky bar) ---------------- */
function bumpBag() { const b = $('#bag-count'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
function addToBag(p, o) {
  o = o || {};
  const btn = o.btn;
  if (btn) btn.classList.add('busy');
  later(() => {
    if (btn) btn.classList.remove('busy');
    if (state.atcFail) { toast('Couldn’t add to bag', { tone: 'warning', sub: 'Check your connection and try again.', action: 'Retry', fn: () => { state.atcFail = false; addToBag(p, o); } }); return; }
    state.bag[p.id] = (state.bag[p.id] || 0) + (o.qty || 1);
    if (o.size) state.bagSize[p.id] = o.size;
    if (o.amt) state.giftAmt = o.amt;
    afterAdd(p, o.size ? 'Size ' + o.size : null);
  }, o.instant ? 0 : 450);
}
function afterAdd(p, sub) {
  saveBag();
  state.lastAdded = { id: p.id, sub };
  refreshTile(p.id); bumpBag(); refreshModule('offer'); refreshModule('set');
  fbtAfterAdd(p);
  if (state.variant === 'b') { state.atcBarOff = false; showAtcBar(); return; }
  if (bp() === 'd') showMinibag();
  else toast('Added to bag', { tone: 'success', thumb: p.imgs[0], sub: offerAfterAddLine(p) ? esc(offerAfterAddLine(p)) : (sub || esc(p.name)), action: 'Go to Cart', solid: true, fn: () => openBagTab() });
}
function refreshModule(id) { const el = $('#grid [data-mod="' + id + '"]'); if (el) { const t = document.createElement('div'); t.innerHTML = moduleHTML(id); t.firstChild.style.animation = 'none'; el.replaceWith(t.firstChild); } }
let mbT;
function showMinibag() {
  const L = state.lastAdded, p = L && BYID[L.id], mb = $('#minibag'); if (!p) return;
  const n = bagCount();
  mb.innerHTML = '<div class="mb-head">' + ic('check_circle', 'sm fill') + 'Added to your bag<button class="ibtn sm" data-act="mb-close" aria-label="Close">' + ic('close', 'sm') + '</button></div>' +
    '<div class="mb-item"><img src="' + p.imgs[0] + '" alt=""><div><b>' + esc(p.name) + '</b><span>' + (L.sub ? esc(L.sub) + ' · ' : '') + inr(priceOf(p)) + '</span></div></div>' +
    (isOfferItem(p) ? '<p class="mb-offer">' + ic('sell', 'xs') + esc(offerLine(offerCount())) + '</p>' : '') +
    '<div class="mb-sum"><span>Bag subtotal · ' + plural(n, 'item') + '</span><b>' + inr(bagTotal()) + '</b></div>' +
    '<div class="mb-acts"><button class="btn btn-secondary btn-sm" data-act="bag">View bag</button><button class="btn btn-primary btn-sm" data-act="checkout">Checkout</button></div>' +
    '<p class="mb-note">' + ic('local_shipping', 'xs') + 'Free shipping on every order</p>';
  mb.hidden = false; mb.style.animation = 'none'; void mb.offsetWidth; mb.style.animation = '';
  clearTimeout(mbT); mbT = setTimeout(hideMinibag, 6000);
}
function hideMinibag() { clearTimeout(mbT); $('#minibag').hidden = true; }
function showAtcBar() {
  const L = state.lastAdded, p = L && BYID[L.id], bar = $('#atc-bar'); if (!p || state.atcBarOff) return;
  const n = bagCount();
  bar.innerHTML = '<div class="in"><img src="' + p.imgs[0] + '" alt=""><div class="t"><b>' + esc(p.name) + '</b><span>' + plural(n, 'item') + ' · ' + inr(bagTotal()) + '</span></div>' +
    '<button class="btn btn-text only-d" data-act="bag">View bag</button><button class="btn btn-primary btn-sm" data-act="checkout">Checkout' + ic('arrow_forward', 'sm') + '</button><button class="ibtn sm" data-act="atc-close" aria-label="Dismiss">' + ic('close', 'sm') + '</button></div>';
  bar.hidden = false; renderPill();
}
function hideAtcBar() { $('#atc-bar').hidden = true; renderPill(); }

function onAdd(p, btn, user) {
  if (p.kind === 'giftcard') return openGift(p);
  if (state.bag[p.id] && p.kind !== 'coin') return toast('Already in your bag', { tone: 'warning', action: 'View bag', fn: () => openBagTab() });
  if (needsSize(p)) return openSize(p);
  if (p.kind === 'coin') { if ((state.bag[p.id] || 0) >= MAX_MULTI) return toast('That’s the maximum of ' + MAX_MULTI + ' per order', { tone: 'warning' }); }
  addToBag(p, { btn, user });
}
/* “View bag” (mini-bag, sticky bar, toast, header icon) opens the bag page. Add to bag itself never leaves the PLP. */
function openBagTab() { saveBag(); window.open('bag.html', 'mia-bag'); }
function toggleWish(p) {
  if (!state.loggedIn) return openLogin(p.id);
  if (state.wish.has(p.id)) {
    state.wish.delete(p.id); refreshTile(p.id);
    toast('Removed from wishlist', { tone: 'danger', icon: 'heart-off', action: 'Undo', fn: () => { state.wish.add(p.id); refreshTile(p.id); } });
  } else {
    state.wish.add(p.id); refreshTile(p.id);
    toast('Saved to wishlist', { tone: 'success', icon: 'heart', action: 'View', fn: () => toast('Opens your wishlist') });
  }
}

/* ---------------- Mobile menu: the live category list (sub-categories indented) ---------------- */
function openMenu() {
  sheetCtx = { kind: 'menu' };
  const row = (k, sub) => '<li><button class="mnav-i' + (sub ? ' sub' : '') + (state.scen === k ? ' is-on' : '') + '" data-act="go" data-scen="' + k + '">' + esc(SCEN[k].label) + ic('chevron_right', 'sm') + '</button></li>';
  const list = HDR_CATS.filter(c => c[1]).map(c => row(c[1]) + Object.keys(SCEN).filter(k => SCEN[k].parent === c[1]).map(k => row(k, true)).join('')).join('') + row('all') + row('coins') + row('giftcards');
  openOverlay(head('Shop by category', '') + '<div class="s-body" data-body><ul class="mnav">' + list + '</ul></div>', { type: 'sheet', label: 'Menu' });
}
