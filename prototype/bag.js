/* Mia · Bag page (prototype). Opened in a new tab after Add to bag on the PLP.
   Same structure as the live /cart: items · making-charges offer · payment details · checkout. */
'use strict';
fresh();
let pending = null, failed = null;
function readAll() {
  const b = loadBag(); state.bag = b.bag; state.bagSize = b.size; state.giftAmt = b.amt;
  try { pending = JSON.parse(localStorage.getItem(BAG_PENDING) || 'null'); failed = JSON.parse(localStorage.getItem(BAG_ERROR) || 'null'); } catch (e) { pending = failed = null; }
  if (pending && (Date.now() - pending.at > 8000 || state.bag[pending.id])) pending = null;
  if (failed && Date.now() - failed.at > 60000) failed = null;
}
const ids = () => Object.keys(state.bag).filter(id => BYID[id] && state.bag[id] > 0);
const lineTotal = id => (BYID[id].kind === 'giftcard' ? (state.giftAmt || 5000) : unitPrice(BYID[id], state.bagSize[id])) * state.bag[id];

function rowHTML(id) {
  const p = BYID[id], q = state.bag[id], multi = p.kind === 'coin' || p.kind === 'giftcard';
  const meta = [specOf(p), state.bagSize[id] ? 'Size ' + state.bagSize[id] + (variantOf(p, state.bagSize[id]) && variantOf(p, state.bagSize[id]).weight ? ' · ' + fmtWeight(variantOf(p, state.bagSize[id]).weight) : '') : '', p.kind === 'giftcard' ? 'Value ' + inr(state.giftAmt || 5000) : ''].filter(Boolean).join(' · ');
  return '<li class="bg-item"><a class="bg-img" href="#" aria-label="' + esc(p.name) + '"><img src="' + p.imgs[0] + '" alt=""></a>' +
    '<div class="bg-i"><h3>' + esc(p.name) + '</h3><p class="bg-meta">' + esc(meta) + '</p>' +
    (isOfferItem(p) ? '<p class="bg-tag">' + ic('sell', 'xs') + 'On offer · making charges</p>' : '') +
    '<div class="bg-row"><b class="bg-price">' + inr(lineTotal(id)) + '</b>' +
    (multi ? '<div class="bg-qty" role="group" aria-label="Quantity"><button data-dec="' + id + '" aria-label="Remove one">' + ic(q === 1 ? 'delete' : 'remove', 'sm') + '</button><output>' + q + '</output><button data-inc="' + id + '" aria-label="Add one"' + (q >= MAX_MULTI ? ' disabled' : '') + '>' + ic('add', 'sm') + '</button></div>' : '<span class="bg-q">Qty 1</span>') +
    '</div></div><button class="bg-rm" data-rm="' + id + '" aria-label="Remove ' + esc(p.name) + '">' + ic('close', 'sm') + '</button></li>';
}
function offerCard() {
  if (!ids().some(id => isOfferItem(BYID[id])) && !ALL.some(isOfferItem)) return '';
  const n = offerCount(), t = offerTier(n), save = offerSaving(), pct = Math.min(100, n / OFFER_MAX.n * 100);
  return '<section class="bg-card bg-offer"><p class="ov">' + ic('sell', 'xs') + 'Offer on select designs</p><h2>' + esc(offerLine(n)) + '</h2>' +
    (save ? '<p class="bg-save">You save ' + inr(save) + ' on making charges</p>' : '') +
    '<div class="of-bar"><span style="width:' + pct + '%"></span></div><ol class="of-slots">' + offerSlots() + '</ol>' +
    '<table class="of-tbl"><thead><tr><th>Offer designs in bag</th><th>Off on making</th></tr></thead><tbody>' + OFFER.tiers.map((x, i) => '<tr' + (t && t.n === x.n ? ' class="is-on"' : '') + '><td>' + x.n + (i === OFFER.tiers.length - 1 ? ' or more' : '') + '</td><td>' + x.pct + '%</td></tr>').join('') + '</tbody></table>' +
    '<a class="text-link" href="site.html?onoffer=1">Explore offer designs' + ic('chevron_right', 'sm') + '</a></section>';
}
function render() {
  const list = ids(), n = list.reduce((s, id) => s + state.bag[id], 0), sub = list.reduce((s, id) => s + lineTotal(id), 0), save = offerSaving(), total = sub - save;
  const pend = pending && BYID[pending.id] ? '<li class="bg-item is-pending" aria-busy="true"><span class="bg-img"><img src="' + BYID[pending.id].imgs[0] + '" alt=""></span><div class="bg-i"><h3>' + esc(BYID[pending.id].name) + '</h3><p class="bg-meta"><span class="spinner"></span> Adding to your bag…</p></div></li>' : '';
  const err = failed && BYID[failed.id] ? '<div class="bg-alert" role="alert">' + ic('error', 'sm') + '<span>Couldn’t add <b>' + esc(BYID[failed.id].name) + '</b>. Go back to the listing and try again.</span><button data-dismiss aria-label="Dismiss">' + ic('close', 'sm') + '</button></div>' : '';
  document.title = 'Bag (' + n + ') · Mia by Tanishq';
  if (!list.length && !pend) {
    $('#bag').innerHTML = err + '<div class="state bg-empty"><span class="ic">' + ic('shopping_bag') + '</span><h2>Your bag is empty</h2><p>Add a design from the listing and it’ll show up here.</p><div class="row"><a class="btn btn-primary btn-sm" href="site.html" data-back>Continue shopping</a></div></div>';
    return;
  }
  $('#bag').innerHTML = err + '<div class="bg-head"><h1>Bag <span>' + plural(n, 'item') + '</span></h1></div><div class="bg-grid">' +
    '<div class="bg-left"><ul class="bg-list">' + pend + list.map(rowHTML).join('') + '</ul>' +
    '<p class="bg-note">' + ic('local_shipping', 'xs') + 'Free shipping on every order · Check delivery at the next step</p></div>' +
    '<aside class="bg-right">' + offerCard() +
    '<section class="bg-card"><h2 class="bg-h2">Payment details</h2><dl class="bg-sum"><div><dt>Sub total (' + plural(n, 'item') + ')</dt><dd>' + inr(sub) + '</dd></div>' +
    (save ? '<div class="ok"><dt>Making charges offer</dt><dd>− ' + inr(save) + '</dd></div>' : '') +
    '<div><dt>Delivery</dt><dd>Free</dd></div><div class="tot"><dt>Total</dt><dd>' + inr(total) + '</dd></div></dl>' +
    '<button class="btn btn-primary btn-block" data-checkout>Checkout</button></section></aside></div>' +
    '<div class="bg-bar"><div><small>Total</small><b>' + inr(total) + '</b></div><button class="btn btn-primary" data-checkout>Checkout</button></div>';
  $$('#bag img').forEach(i => i.classList.add('is-in'));
}
let tT;
function toastMsg(m) { const t = $('#toast'); t.innerHTML = '<div class="toast tone-neutral" role="status"><span class="msg">' + m + '</span></div>'; t.classList.add('is-on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('is-on'), 2600); }
function commit() { saveBag(); render(); }
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b) return; const d = b.dataset;
  if (d.inc) { state.bag[d.inc] = Math.min(MAX_MULTI, state.bag[d.inc] + 1); commit(); }
  else if (d.dec) { if (--state.bag[d.dec] <= 0) delete state.bag[d.dec]; commit(); }
  else if (d.rm) { const p = BYID[d.rm]; delete state.bag[d.rm]; delete state.bagSize[d.rm]; commit(); toastMsg('Removed ' + esc(p.name)); }
  else if (b.hasAttribute('data-dismiss')) { localStorage.removeItem(BAG_ERROR); failed = null; render(); }
  else if (b.hasAttribute('data-checkout')) toastMsg('Opens checkout (order details)');
  else if (b.hasAttribute('data-back') && window.opener && !window.opener.closed) { e.preventDefault(); window.opener.focus(); window.close(); }
  else if (b.classList.contains('bg-img')) e.preventDefault();
});
addEventListener('storage', e => { if ([BAG_KEY, BAG_PENDING, BAG_ERROR].indexOf(e.key) > -1) { readAll(); render(); } });
readAll(); render();
setTimeout(() => { readAll(); render(); }, 9000);   /* drop a stale "Adding…" row */

/* Broken product photo = the live placeholder (Mia wordmark on light pink). */
document.addEventListener('error', e => { const t = e.target; if (t.tagName === 'IMG' && !t.classList.contains('is-ph')) { t.classList.add('is-ph'); t.src = 'assets/img-missing.svg'; } }, true);
