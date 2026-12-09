/* Mia web PLP · "Frequently bought together" (opens inline after Add to bag, like Swiggy / CaratLane).
   A full-width panel slides open directly BELOW THE ROW of the product just added, with a notch pointing at it.
   One panel at a time; adding from inside the panel keeps it open and marks the card; × closes it.

   Recommendation source, in order (production):
   1. Co-purchase: products most often in the same order as this one (orders, last 180 days, min support).
   2. Same collection (shared collection attribute), e.g. matching earrings + pendant.
   3. Complementary / stackable category in the same metal colour and price band (rules below).
   The prototype has no order data, so it uses 2 + 3 (SAMPLE). */
'use strict';
const FBT_PAIRS = {
  Earrings: ['Pendant', 'Necklace', 'Ring', 'Bracelet', 'Chain'],
  Ring: ['Ring', 'Earrings', 'Bracelet', 'Pendant'],          /* rings stack with rings */
  Pendant: ['Chain', 'Earrings', 'Ring', 'Bracelet'],
  Necklace: ['Earrings', 'Bracelet', 'Ring'],
  Chain: ['Pendant', 'Earrings', 'Bracelet'],
  Bracelet: ['Bracelet', 'Ring', 'Earrings', 'Bangle'],
  Bangle: ['Bangle', 'Bracelet', 'Ring', 'Earrings'],
  Mangalsutra: ['Earrings', 'Ring', 'Bangle'],
  Anklet: ['Toe Rings', 'Anklet'], 'Toe Rings': ['Anklet']
};
const FBT_MAX = 8, FBT_MIN = 2;
const collectionOf = p => p.name.split(' ').slice(0, 2).join(' ').toLowerCase();
function fbtFor(p) {
  if (!p || p.kind !== 'fine') return [];
  const pairs = FBT_PAIRS[p.cat] || [], col = collectionOf(p);
  return ALL.filter(x => x.id !== p.id && x.kind === 'fine' && x.stock !== 'store' && !(state.store && !stockAt(x, state.store)))
    .map(x => {
      let s = 0;
      if (collectionOf(x) === col && x.cat !== p.cat) s += 6;                 /* same collection, different piece */
      const k = pairs.indexOf(x.cat); if (k > -1) s += 4 - Math.min(3, k);   /* complementary / stackable */
      if (x.colour && x.colour === p.colour) s += 1.5;
      if (x.metal === p.metal) s += 1;
      if (priceOf(x) >= priceOf(p) * 0.4 && priceOf(x) <= priceOf(p) * 1.3) s += 1;   /* "add-on" price band */
      if (x.badge === 'Bestseller') s += 0.5;
      return { x, s };
    })
    .filter(o => o.s >= 4).sort((a, b) => b.s - a.s || ALL.indexOf(a.x) - ALL.indexOf(b.x)).slice(0, FBT_MAX).map(o => o.x);
}
function fbtCard(x) {
  const inBag = !!state.bag[x.id], was = wasOf(x);
  return '<li class="fbt-card"><button class="fbt-img" data-act="pdp" data-id="' + x.id + '" aria-label="' + esc(x.name) + '"><img src="' + x.imgs[0] + '" alt="" loading="lazy" decoding="async"></button>' +
    '<div class="fbt-i"><p class="fbt-price"><b>' + inr(priceOf(x)) + '</b>' + (was ? '<s>' + inr(was) + '</s>' : '') + '</p><p class="fbt-name">' + esc(x.name) + '</p><p class="fbt-spec">' + esc(specOf(x)) + '</p>' +
    (x.offer ? '<p class="fbt-off">' + (x.offer.type === 'flat' ? x.offer.pct + '% off' : x.offer.pct + '% off making charges') + '</p>' : '') + '</div>' +
    (inBag ? '<button class="fbt-add is-done" data-act="bag">' + ic('check', 'sm') + 'In bag</button>' : '<button class="fbt-add" data-act="fbt-add" data-id="' + x.id + '">' + ic('shopping_bag', 'sm') + 'Add</button>') + '</li>';
}
function fbtHTML(p, list) {
  return '<section class="full fbt" id="fbt" aria-label="Frequently bought together with ' + esc(p.name) + '">' +
    '<div class="fbt-h"><div><h3>Frequently bought together</h3><p>Goes well with ' + esc(p.name) + '</p></div>' +
    '<div class="fbt-nav"><button class="ibtn sm fbt-arrow" data-act="fbt-scroll" data-dir="-1" aria-label="Previous">' + ic('chevron_left', 'sm') + '</button><button class="ibtn sm fbt-arrow" data-act="fbt-scroll" data-dir="1" aria-label="Next">' + ic('chevron_right', 'sm') + '</button>' +
    '<button class="ibtn sm" data-act="fbt-close" aria-label="Close suggestions">' + ic('close', 'sm') + '</button></div></div>' +
    '<ul class="fbt-row">' + list.map(fbtCard).join('') + '</ul></section>';
}
/* Called after every successful add. Adding something that is already in the open panel just updates the panel. */
function fbtAfterAdd(p) {
  const open = $('#fbt');
  if (open && state.fbtList && state.fbtList.indexOf(p.id) > -1) return refreshFbt();
  const list = fbtFor(p);
  if (list.length < FBT_MIN) { state.fbt = null; if (open) open.remove(); return; }
  state.fbt = p.id; state.fbtList = list.map(x => x.id); state.fbtNew = true;
  placeFbt();
}
/* Insert after the last grid item that starts on the same visual row as the product tile. Re-run after any grid render. */
function placeFbt() {
  const old = $('#fbt'); if (old) old.remove();
  if (!state.fbt) return;
  const grid = $('#grid'), tile = grid && grid.querySelector('[data-tile="' + state.fbt + '"]'); if (!tile) return;
  const p = BYID[state.fbt], list = (state.fbtList || []).map(id => BYID[id]).filter(Boolean); if (list.length < FBT_MIN) return;
  const tb = tile.getBoundingClientRect(); let last = tile;
  for (let n = tile.nextElementSibling; n; n = n.nextElementSibling) { if (n.getBoundingClientRect().top < tb.bottom - 1) last = n; else break; }
  last.insertAdjacentHTML('afterend', fbtHTML(p, list));
  const panel = $('#fbt'), pb = panel.getBoundingClientRect();
  panel.style.setProperty('--nx', Math.round(tb.left + tb.width / 2 - pb.left) + 'px');
  if (state.fbtNew) {
    state.fbtNew = false; panel.classList.add('is-new');
    if (pb.bottom > innerHeight - 24) scrollTo({ top: scrollY + Math.min(pb.top - $('#hdr').offsetHeight - 160, pb.bottom - innerHeight + 96), behavior: 'smooth' });
  }
  fbtArrows();
}
function refreshFbt() {
  const panel = $('#fbt'); if (!panel) return;
  const row = panel.querySelector('.fbt-row'), x = row.scrollLeft;
  row.innerHTML = (state.fbtList || []).map(id => fbtCard(BYID[id])).join(''); row.scrollLeft = x; fbtArrows();
}
function closeFbt() { state.fbt = null; state.fbtList = null; const p = $('#fbt'); if (p) p.remove(); }
function fbtArrows() {
  const r = $('#fbt .fbt-row'); if (!r) return; const [l, rt] = $$('#fbt .fbt-arrow');
  const over = r.scrollWidth > r.clientWidth + 4;
  l.hidden = rt.hidden = !over; l.disabled = r.scrollLeft < 4; rt.disabled = r.scrollLeft + r.clientWidth >= r.scrollWidth - 4;
}
document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('fbt-row')) fbtArrows(); }, true);
