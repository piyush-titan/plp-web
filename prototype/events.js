/* Mia web PLP · events */
'use strict';
function targetF(el) {
  if (el.closest('#sheet') && sheetCtx && sheetCtx.f) return { f: sheetCtx.f, live: false, where: 'sheet' };
  if (el.closest('#rail')) return railDraft ? { f: railDraft, live: false, where: 'drawer' } : { f: state.f, live: true, where: 'rail' };
  return { f: state.f, live: true, where: 'page' };
}
function afterChange(t) { if (t.live) applyAndReload(); else if (t.where === 'sheet') redrawCtx(); else renderRail(); }
function readPrice(t) {
  const scope = t.where === 'sheet' ? $('#sheet') : $('#rail');
  const raw = k => (scope.querySelector('[data-price="' + k + '"]') || {}).value || '';
  const lo = raw('min'), hi = raw('max'), min = lo.replace(/\D/g, '') === '' ? 0 : Number(lo.replace(/\D/g, '')), max = hi.replace(/\D/g, '') === '' ? Infinity : Number(hi.replace(/\D/g, ''));
  if (max <= min) return { err: { min: lo, max: hi, msg: 'Maximum must be more than minimum' } };
  return { price: min === 0 && max === Infinity ? null : { min, max } };
}
const PDP_TOAST = p => toast('Opens ' + esc(p.name), { sub: 'Prototype: reload the page to see Back restore your place', action: 'Simulate Back', fn: () => location.reload(), ms: 6000 });

/* Availability options are mutually exclusive: “only in store” and “exclude out of stock (= online only)” can't both hold. */
function setFlag(f, k) { f[k] = !f[k]; if (f[k]) { if (k === 'storeOnly') f.inStock = false; if (k === 'inStock') f.storeOnly = false; } }
document.addEventListener('click', e => {
  const acc = e.target.closest('.ft-acc'); if (acc) { const g = acc.closest('.ft-grp'), open = !g.classList.contains('is-open'); g.classList.toggle('is-open', open); acc.setAttribute('aria-expanded', open); return; }
  if (e.target.closest('.ft a')) return;
  const el = e.target.closest('button, a, [data-act]'); if (!el) {
    if (state.sortOpen && !e.target.closest('#sort-dd')) { state.sortOpen = false; renderToolbar(); }
    return;
  }
  if (el.tagName === 'A') e.preventDefault();
  if (state.sortOpen && !el.closest('#sort-dd')) { state.sortOpen = false; renderToolbar(); }
  const d = el.dataset, act = d.act, p = d.id ? BYID[d.id] : null;

  if (d.sort) {
    state.sort = d.sort; state.sortOpen = false;
    if (sheetCtx && sheetCtx.kind === 'sort') closeOverlay();
    applyAndReload(); return;
  }
  if (d.chip) {
    const c = $('#chips')._list[+d.chip];
    if (c.k === 'sort') state.sort = state.sort === c.v ? 'best' : c.v;
    else if (c.k === 'flag') setFlag(state.f, c.v);
    else if (c.k === 'band') { const b = bandById(c.v); state.f.price = c.on ? null : { min: b.min, max: b.max }; }
    else state.f[c.k].has(c.v) ? state.f[c.k].delete(c.v) : state.f[c.k].add(c.v);
    applyAndReload(); return;
  }
  if (d.rm != null && !el.closest('#sheet')) { chipRemovers[+d.rm](); applyAndReload(); return; }
  if (d.facet) { const t = targetF(el), s = t.f[d.facet]; s.has(d.val) ? s.delete(d.val) : s.add(d.val); afterChange(t); return; }
  if (d.flag) { const t = targetF(el); setFlag(t.f, d.flag); afterChange(t); return; }
  if (d.band) {
    const t = el.closest('[data-mod]') ? { f: state.f, live: true } : targetF(el), b = bandById(d.band), on = t.f.price && t.f.price.min === b.min && t.f.price.max === b.max;
    t.f.price = on ? null : { min: b.min, max: b.max }; state.priceErr = null; afterChange(t); return;
  }
  if (d.group) { sheetCtx.group = d.group; sheetCtx.jump = true; drawFilters(); return; }
  if (d.size) { sheetCtx.size = d.size; drawSize(); return; }
  if (d.lsize) { sheetCtx.lead.size = d.lsize; sheetCtx.lead.errs.size = false; sheetCtx.lead.name = $('#l-name').value; sheetCtx.lead.phone = $('#l-phone').value; drawSize(); return; }
  if (d.amt) { sheetCtx.amt = +d.amt; sheetCtx.custom = ''; drawGift(); return; }
  if (d.gcQty) { sheetCtx.qty = Math.max(1, Math.min(MAX_MULTI, sheetCtx.qty + +d.gcQty)); drawGift(); return; }
  if (d.leadStore) { keepLeadData(); sheetCtx.data.store = d.leadStore; openLead(sheetCtx.lead, sheetCtx.id, sheetCtx.data); return; }
  if (d.leadWhen) { keepLeadData(); sheetCtx.data.when = d.leadWhen; openLead(sheetCtx.lead, sheetCtx.id, sheetCtx.data); return; }

  switch (act) {
    case 'menu': openMenu(); break;
    case 'go': closeOverlay(); scrollTo(0, 0); state.scen = d.scen; state.f = emptyF(); state.page = 1; state.store = state.scen === 'giftcards' ? null : state.store; render({ skeleton: true }); later(() => render(), 250); break;   /* close first: closeOverlay() clears pending timers */
    case 'toast': toast(esc(d.msg)); break;
    case 'cur': $$('.ft-tog button').forEach(b => { const on = b.textContent === el.textContent; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); break;
    case 'login-hdr': if (state.loggedIn) toast('Opens your account'); else openLogin(null); break;
    case 'close': closeOverlay(); break;
    case 'pdp': if (p) { state.recent = [p.id].concat(state.recent.filter(x => x !== p.id)).slice(0, 8); saveReturn(p); PDP_TOAST(p); } break;
    case 'view': state.view = state.view === 'one' ? 'grid' : 'one'; render(); break;
    case 'espot-band': { const b = bandById(d.band); state.f.price = { min: b.min, max: b.max }; applyAndReload(); break; }
    case 'sort-toggle': state.sortOpen = !state.sortOpen; renderToolbar(); if (state.sortOpen) { const b = $('.sort-menu .is-on'); b && b.focus(); } break;
    case 'toggle-rail':
      if (bp() === 'd') { state.rail = !state.rail; try { sessionStorage.setItem('mia-rail', state.rail ? '1' : '0'); } catch (x) { } renderToolbar(); renderRail(); renderGrid(); }
      else openRailDrawer();
      break;
    case 'chips-l': $('#chips').scrollBy({ left: -320 }); break;
    case 'chips-r': $('#chips').scrollBy({ left: 320 }); break;
    case 'clear': state.f = emptyF(); applyAndReload(); break;
    case 'fg': if (groupOpen(d.key)) { state.railOpen.delete(d.key); state.railClosed.add(d.key); } else { state.railOpen.add(d.key); state.railClosed.delete(d.key); } renderRail(); break;
    case 'fg-clear': { const f = state.f; if (d.key === 'price') f.price = null; else if (d.key === 'avail') { f.inStock = false; f.storeOnly = false; } else f[d.key].clear(); applyAndReload(); break; }
    case 'more': state.railMore.has(d.key) ? state.railMore.delete(d.key) : state.railMore.add(d.key); renderRail(); break;
    case 'price-apply': {
      const t = targetF(el), r = readPrice(t);
      if (r.err) { state.priceErr = r.err; t.where === 'sheet' ? redrawCtx() : renderRail(); return; }
      state.priceErr = null; t.f.price = r.price; afterChange(t); break;
    }
    case 'rail-apply': state.f = railDraft; closeRailDrawer(); applyAndReload(); break;
    case 'rail-clear': railDraft = emptyF(); renderRail(); break;
    case 'm-sort': openSort(); break;
    case 'm-price': openQuick('price', 'Price'); break;
    case 'm-q': { const g = liveGroup(d.key); openQuick(d.key, g ? g.title : d.key); break; }
    case 'm-metal': openQuick('metal', 'Metal'); break;
    case 'm-colour': openQuick('colour', 'Metal Colour'); break;
    case 'm-filter': openFilters(); break;
    case 'sheet-clear': if (sheetCtx.kind === 'quick') { const k = sheetCtx.key; if (k === 'price') sheetCtx.f.price = null; else sheetCtx.f[k].clear(); } else sheetCtx.f = emptyF(); state.priceErr = null; redrawCtx(); break;
    case 'sheet-apply': state.f = sheetCtx.f; closeOverlay(); applyAndReload(); break;
    case 'retry': state.error = false; render({ skeleton: true }); later(() => render(), 600); break;
    case 'load-more': loadMore(); break;
    case 'more-retry': state.moreFail = false; loadMore(); break;
    case 'page': goPage(+d.p); break;
    case 'top': scrollTo({ top: 0, behavior: 'smooth' }); break;
    case 'add': if (p) onAdd(p, el, true); break;
    case 'inc': if (state.bag[p.id] >= MAX_MULTI) return toast('That’s the maximum of ' + MAX_MULTI + ' per order', { tone: 'warning' }); state.bag[p.id]++; refreshTile(p.id); bumpBag(); if (state.bag[p.id] >= MAX_MULTI) toast('That’s the maximum of ' + MAX_MULTI + ' per order', { tone: 'warning' }); break;
    case 'dec': state.bag[p.id]--; if (!state.bag[p.id]) { delete state.bag[p.id]; toast('Removed from bag', { tone: 'danger', icon: 'remove_shopping_cart', action: 'Undo', fn: () => { state.bag[p.id] = 1; refreshTile(p.id); } }); } refreshTile(p.id); break;
    case 'wish': if (p) toggleWish(p); break;
    case 'login': { const pid = sheetCtx.pending; state.loggedIn = true; closeOverlay(); if (pid) { state.wish.add(pid); refreshTile(pid); toast('Logged in and saved', { tone: 'success', icon: 'heart' }); } post({ type: 'state', toggles: toggles() }); break; }
    case 'similar': if (p) openSimilar(p); break;
    case 'visual': openVisual(); break;
    case 'offer-info': openOfferInfo(); break;
    case 'offer-shop': closeOverlay(); state.f = emptyF(); state.f.onOffer = true; applyAndReload(); break;
    case 'resume-apply': state.f = lfToF(lastFilters()); applyAndReload(); break;
    case 'resume-hide': state.persoDismissed = true; renderGrid(); toast('Okay, we won’t show that again this visit'); break;
    case 'insize-all': state.scen = 'rings'; state.f = emptyF(); state.f.rsize.add(state.perso.ringSize); state.page = 1; scrollTo(0, 0); render(); break;
    case 'newsince-all': state.sort = 'new'; applyAndReload(); break;
    case 'fbt-close': closeFbt(); break;
    case 'fbt-scroll': { const r = $('#fbt .fbt-row'); r.scrollBy({ left: r.clientWidth * 0.8 * +d.dir, behavior: 'smooth' }); break; }
    case 'slide': stopAutoSlide(); stepSlides(el.closest('.media').querySelector('.slides'), +el.dataset.dir); break;
    case 'size-add': { const c = sheetCtx, pp = BYID[c.id]; closeOverlay(); addToBag(pp, { size: c.size, instant: true, user: true }); break; }  /* the variant (size → weight, price) goes to the bag */
    case 'size-lead': sheetCtx.mode = 'lead'; drawSize(); break;
    case 'size-req': sheetCtx.lead.size = el.dataset.z; sheetCtx.lead.errs = {}; sheetCtx.mode = 'lead'; drawSize(); break;
    case 'size-guide': sheetCtx.mode = 'guide'; drawSize(); break;
    case 'sg-pick': sheetCtx.size = el.dataset.z; sheetCtx.mode = 'pick'; drawSize(); break;
    case 'size-back': sheetCtx.mode = 'pick'; drawSize(); break;
    case 'size-lead-submit': {
      const L = sheetCtx.lead; L.name = $('#l-name').value.trim(); L.phone = $('#l-phone').value;
      L.errs = { size: !L.size, name: !L.name, phone: !validPhone(L.phone) };
      if (L.errs.size || L.errs.name || L.errs.phone) { drawSize(); return; }
      state.sizeLeads[sheetCtx.id] = L.size; sheetCtx.mode = 'done'; drawSize(); break;
    }
    case 'gift-add': { const c = sheetCtx, amount = c.custom ? Number(String(c.custom).replace(/\D/g, '')) : c.amt, gp = BYID[c.id]; closeOverlay(); addToBag(gp, { qty: c.qty, amt: amount, instant: true, user: true }); break; }
    case 'bag': hideMinibag(); openBagTab(); break;
    case 'checkout': hideMinibag(); toast('Opens checkout'); break;
    case 'mb-close': hideMinibag(); break;
    case 'atc-close': state.atcBarOff = true; hideAtcBar(); break;
    case 'add-set': { const pr = setPair(); pr.forEach(x => { if (!state.bag[x.id]) state.bag[x.id] = 1; }); afterAdd(pr[1], 'Set of 2'); break; }
    case 'gift-go': if (d.k === 'band') { const b = bandById(d.v); state.f.price = { min: b.min, max: b.max }; } else state.f[d.k].add(d.v); applyAndReload(); break;
    case 'store-search': openStoreSearch(); break;
    case 'store-q': setStoreQuery(d.q, true); break;
    case 'use-loc': state.loc = LOC_DEFAULT; setStoreQuery('', false); post({ type: 'state', toggles: toggles() }); break;
    case 'enter-store': enterStore(d.sid); break;
    case 'exit-store': exitStore(); break;
    case 'store-retry': enterStore(state.store); break;
    case 'pstores': if (p) openProductStores(p); break;
    case 'o-loc': $('#o-pin').value = LOC_DEFAULT.pin; break;
    case 'o-edit': openProductStores(BYID[sheetCtx.id], { edit: true, inplace: true }); break;
    case 'o-retry': state.storeApiFail = false; post({ type: 'state', toggles: toggles() }); checkStores(p); break;
    case 'o-submit': {
      keepOmni(); const D = sheetCtx.data;
      D.errs = { name: !D.name.trim(), phone: !validPhone(D.phone), pin: !/^[1-9]\d{5}$/.test(D.pin.trim()) };
      if (D.errs.name || D.errs.phone || D.errs.pin) { D.auto = false; openProductStores(BYID[sheetCtx.id], { data: D, inplace: true }); return; }
      state.contact = { name: D.name.trim(), phone: D.phone.trim(), pin: D.pin.trim() };
      if (!state.loc || state.loc.pin !== state.contact.pin) state.loc = { pin: state.contact.pin, label: state.contact.pin };
      checkStores(BYID[sheetCtx.id]); break;
    }
    case 'lead': openLead(d.kind, d.id || null); break;
    case 'lead-submit': {
      keepLeadData(); const D = sheetCtx.data;
      if (D.askContact) { D.errs = { name: !D.name.trim(), phone: !validPhone(D.phone) }; if (D.errs.name || D.errs.phone) { openLead(sheetCtx.lead, sheetCtx.id, D); return; } state.contact = state.contact || { name: D.name.trim(), phone: D.phone.trim(), pin: state.loc ? state.loc.pin : '' }; }
      if (sheetCtx.lead === 'visit-p' && sheetCtx.id) { state.storeLeads[sheetCtx.id] = D.store; refreshTile(sheetCtx.id); }
      leadDone(sheetCtx.lead, D); break;
    }
    case 'exit-go':
      if (d.to === 'expert') { closeOverlay(); openLead('expert'); }
      else if (d.to === 'store') { closeOverlay(); openStoreSearch(); }
      else { closeOverlay(); state.sort = 'bestsellers'; applyAndReload(); }
      break;
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'store-q') return setStoreQuery(t.value, true);
  if (t.hasAttribute('data-gc-custom')) { sheetCtx.custom = t.value.replace(/[^\d,]/g, ''); sheetCtx.focus = true; drawGift(); return; }
  if (t.dataset.price) {   /* digits only: anything else is dropped as it's typed or pasted, then grouped the Indian way */
    const d = t.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 9), v = d ? Number(d).toLocaleString('en-IN') : '';
    if (v !== t.value) { const back = t.value.length - t.selectionStart; t.value = v; const pos = Math.max(0, v.length - back); t.setSelectionRange(pos, pos); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (state.sortOpen) { state.sortOpen = false; renderToolbar(); $('.sort-btn').focus(); return; }
    if (!$('#minibag').hidden) return hideMinibag();
    if (overlayOpen()) return closeOverlay();
  }
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.price) { e.preventDefault(); const b = e.target.closest('.fg-b, .fpane, .s-body').querySelector('[data-act="price-apply"]'); b && b.click(); }
  if (state.sortOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault(); const opts = $$('.sort-menu button'), i = opts.indexOf(document.activeElement);
    opts[(i + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length].focus();
  }
  if (e.key === 'Tab' && overlayOpen()) {
    const box = $('#sheet').classList.contains('is-on') ? $('#sheet') : $('#rail');
    const f = $$('button:not(:disabled), input, [href]', box).filter(x => x.offsetParent); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
$('#scrim').addEventListener('click', closeOverlay);
$('#minibag').addEventListener('mouseenter', () => clearTimeout(mbT));
$('#minibag').addEventListener('mouseleave', () => { mbT = setTimeout(hideMinibag, 2500); });
$('#chips').addEventListener('scroll', chipArrows, { passive: true });

/* Images: fade in on load, placeholder on error */
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('is-in'); }, true);
document.addEventListener('error', e => {
  const t = e.target; if (t.tagName !== 'IMG' || t.closest('header, footer, .hd, .ft, .espot-top')) return;   /* any product photo, anywhere */
  if (t.classList.contains('is-ph')) return;
  t.classList.add('is-ph', 'is-in'); t.src = IMG_MISSING;
}, true);
/* Carousel dots on touch */
document.addEventListener('scroll', e => {
  const s = e.target; if (!s.classList || !s.classList.contains('slides')) return;
  const i = Math.round(s.scrollLeft / s.clientWidth); $$('.dots i', s.parentNode).forEach((d, k) => d.classList.toggle('on', k === i));
}, true);

/* Desktop filter rail: scroll-aware sticky (no inner scrollbar).
   Rail fits the viewport → plain sticky under the toolbar.
   Rail taller → `top` moves by the scroll delta, clamped between "top under the toolbar" and "bottom 16px above the viewport edge":
   scrolling down it travels with the page until its last group is visible, then stays; scrolling up it comes back down,
   so every group is reachable from any scroll depth. Big jumps (filter applied, Back restore) just hit a clamp. */
let railY = null, lastY = scrollY;
function stickRail() {
  const r = $('#rail'), dy = scrollY - lastY; lastY = scrollY;
  if (bp() !== 'd' || r.classList.contains('is-drawer') || $('#body').classList.contains('rail-off')) { r.style.top = ''; railY = null; return; }
  const max = $('#hdr').offsetHeight + $('#toolbar').offsetHeight + 12;
  const min = Math.min(max, innerHeight - r.offsetHeight - 16);
  railY = Math.max(min, Math.min(max, railY === null ? max : railY - dy));
  r.style.top = railY + 'px';
}
if ('ResizeObserver' in window) new ResizeObserver(() => stickRail()).observe($('#rail'));

/* Header shadow, sticky toolbar, filter rail, mobile auto-load */
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    stickRail();
    $('#hdr').classList.toggle('is-scrolled', scrollY > 4);
    const tb = $('#toolbar'); tb.classList.toggle('is-stuck', tb.getBoundingClientRect().top <= $('#hdr').offsetHeight + 1);
  });
}, { passive: true });
let lastBp = null, rsT;
addEventListener('resize', () => {
  clearTimeout(rsT);
  rsT = setTimeout(() => {
    const b = bp();
    if (b !== lastBp) {
      lastBp = b;
      if (b !== 't') closeRailDrawer();
      if ($('#sheet').classList.contains('is-on')) closeOverlay();
      hideMinibag();
    }
    render(); stickRail(); if (state.lastAdded && state.variant === 'b' && !$('#atc-bar').hidden) showAtcBar();
  }, 120);
});
/* Tile photos (max 4): arrows step and wrap around; on pointer devices, hovering a photo auto-advances
   (first step after 0.8 s, then every 1.8 s) and stops when the pointer leaves. Touch: swipe or arrows, no autoplay. */
/* Mouse devices: index-based slide (no scrolling, so no swipe). Touch: native swipe + scroll to the next snap point. */
const clickSlides = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
function setSlide(s, j) {
  s.dataset.i = j; s.style.setProperty('--i', j);
  $$('.dots i', s.parentNode).forEach((d, k) => d.classList.toggle('on', k === j));
}
function stepSlides(s, dir) {
  if (!s) return; const n = s.children.length, w = s.clientWidth; if (n < 2 || !w) return;
  if (clickSlides()) return setSlide(s, ((+s.dataset.i || 0) + dir + n) % n);
  const i = Math.round(s.scrollLeft / w), j = (i + dir + n) % n; s.scrollTo({ left: j * w, behavior: 'smooth' });
}
let autoT = null, autoEl = null;
function stopAutoSlide() { clearTimeout(autoT); clearInterval(autoT); autoT = null; autoEl = null; }
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const m = e.target.closest('.tile .media'); if (!m || m === autoEl) return;
  stopAutoSlide(); const s = m.querySelector('.slides'); if (!s || s.children.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  autoEl = m; autoT = setTimeout(() => { stepSlides(s, 1); autoT = setInterval(() => stepSlides(s, 1), 1800); }, 800);
});
document.addEventListener('pointerout', e => { if (autoEl && !autoEl.contains(e.relatedTarget)) stopAutoSlide(); });
/* Exit intent: pointer leaves through the top edge of the viewport */
document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY <= 4) openExit(); });

/* Header search: rotating “Shop for …” words, as on the live site */
(function () {
  const W = ['Rings', 'Earrings', 'Gifts', 'Coins', 'Anniversary'], t = $('#hd-words'); let i = 0;
  t.innerHTML = W.concat(W[0]).map(x => '<span>' + x + '</span>').join('');
  setInterval(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    i++; t.style.transition = ''; t.style.transform = 'translateY(' + (-17 * i) + 'px)';
    if (i === W.length) setTimeout(() => { t.style.transition = 'none'; t.style.transform = 'none'; i = 0; }, 520);
  }, 2500);
  $('#q').addEventListener('input', ev => ev.target.closest('.hd-search').classList.toggle('has-q', !!ev.target.value));
})();

/* Mobile pill steps aside once the footer is on screen, so it never covers footer links */
if (window.IntersectionObserver) new IntersectionObserver(es => es.forEach(x => $('#pill').classList.toggle('at-foot', x.isIntersecting)), { rootMargin: '0px 0px -40px 0px' }).observe($('.ft'));

/* Bag changed in the bag tab (quantity / remove): mirror it here. */
addEventListener('storage', e => { if (e.key !== BAG_KEY) return; const b = loadBag(); state.bag = b.bag; state.bagSize = b.size; state.giftAmt = b.amt; render(); });

/* Mobile swipe hint (arrows are hidden < 768 px; dots show there are more photos).
   Once per session, on the FIRST tile with more than one photo, as soon as it is 60% in view: the photo glides left to
   reveal a slice of the next one and settles back (twice), with a small “Swipe for more” chip. Any touch on that photo
   cancels it at once and it never plays again this session. Reduced motion: the chip only, no movement. */
const HINT_KEY = 'mia-swipe-hint';
let hintIO = null;
function swipeHint() {
  if (hintIO) { hintIO.disconnect(); hintIO = null; }
  if (bp() !== 'm') return;
  try { if (sessionStorage.getItem(HINT_KEY)) return; } catch (e) { }
  const s = $$('#grid .tile .slides').find(x => x.children.length > 1); if (!s) return;
  hintIO = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    hintIO.disconnect(); hintIO = null;
    setTimeout(() => playHint(s), 600);
  }, { threshold: 0.6 });
  hintIO.observe(s);
}
function playHint(s) {
  if (!s.isConnected || bp() !== 'm') return;
  try { if (sessionStorage.getItem(HINT_KEY)) return; sessionStorage.setItem(HINT_KEY, '1'); } catch (e) { }
  const media = s.closest('.media'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chip = document.createElement('span'); chip.className = 'swipe-hint'; chip.setAttribute('aria-hidden', 'true');
  chip.innerHTML = ic('swipe_left') + 'Swipe for more';
  media.appendChild(chip);
  const kids = Array.from(s.children), anims = [];
  /* glide out with a soft ease-out, hold, glide back with the mirrored curve (same path both ways) */
  const frames = [{ transform: 'translate3d(0,0,0)', easing: 'cubic-bezier(.32,.72,0,1)' }, { transform: 'translate3d(-26%,0,0)', offset: .42, easing: 'linear' }, { transform: 'translate3d(-26%,0,0)', offset: .55, easing: 'cubic-bezier(.68,0,1,.28)' }, { transform: 'translate3d(0,0,0)' }];
  if (!still) kids.forEach(k => anims.push(k.animate(frames, { duration: 1300, delay: 150, iterations: 2, endDelay: 0 })));
  const end = () => { anims.forEach(a => a.cancel()); chip.classList.add('out'); setTimeout(() => chip.remove(), 250); media.removeEventListener('pointerdown', end); media.removeEventListener('touchstart', end); };
  media.addEventListener('pointerdown', end, { once: true }); media.addEventListener('touchstart', end, { once: true, passive: true });
  setTimeout(end, still ? 2600 : 2900);
}
