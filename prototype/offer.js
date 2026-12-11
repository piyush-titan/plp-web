/* Mia web PLP · "Making charges" offer (S09), mirrors the live cart offer:
   on select products, 1 item in the bag → 50% off making charges, 2+ items → 100% off.
   Shown on the PLP as: an “On offer” ribbon + line on eligible tiles, the S09 progress breaker, offer progress after
   Add to bag (mini-bag / toast), an “On offer” filter (Explore applicable products) and a How-it-works sheet.
   Production: eligibility, tiers and making charges come from the promotion engine / price breakup API. */
'use strict';
const OFFER = {
  id: 'mc-2026', name: 'Making charges offer',
  tiers: [{ n: 1, pct: 50 }, { n: 2, pct: 100 }],
  /* SAMPLE eligibility: gold / platinum fine jewellery sold online, not already on another offer, every other SKU. */
  eligible: p => !!p && p.kind === 'fine' && p.metal !== 'Silver' && p.stock !== 'store' && !p.offer && num(p.id) % 2 === 0,
  makingPct: 0.14   /* SAMPLE: making charges ≈ 14% of price (production: price breakup) */
};
const isOfferItem = p => OFFER.eligible(p);
const offerItems = () => Object.keys(state.bag).filter(id => isOfferItem(BYID[id]));
const offerCount = () => offerItems().reduce((s, id) => s + state.bag[id], 0);
const offerTier = n => OFFER.tiers.filter(t => n >= t.n).pop() || null;
const offerNext = n => OFFER.tiers.find(t => n < t.n) || null;
const makingOf = p => Math.round(priceOf(p) * OFFER.makingPct);
function offerSaving() { const t = offerTier(offerCount()); return t ? offerItems().reduce((s, id) => s + makingOf(BYID[id]) * state.bag[id] * t.pct / 100, 0) : 0; }
const OFFER_MAX = OFFER.tiers[OFFER.tiers.length - 1];
/* One line of copy for the current state (used by the breaker, mini-bag, toast and sheet). */
function offerLine(n) {
  const nx = offerNext(n), t = offerTier(n);
  if (!t) return 'Add an offer design to get ' + nx.pct + '% off making charges';
  if (nx) return t.pct + '% off making charges unlocked · add ' + (nx.n - n) + ' more for ' + nx.pct + '% off';
  return OFFER_MAX.pct + '% off making charges unlocked';
}
/* Progress: one slot per tier step. Filled slots show the bag's offer pieces. */
function offerSlots() {
  const ids = []; offerItems().forEach(id => { for (let k = 0; k < state.bag[id]; k++) ids.push(id); });
  return OFFER.tiers.map((t, i) => { const p = BYID[ids[i]]; return '<li class="of-slot' + (p ? ' is-on' : '') + '">' + (p ? '<img src="' + p.imgs[0] + '" alt="">' : '<span>' + ic('add', 'sm') + '</span>') + '<b>' + (t.pct === 100 ? 'Free' : t.pct + '% off') + '</b><small>' + t.n + (i === OFFER.tiers.length - 1 ? '+ items' : ' item') + '</small></li>'; }).join('');
}
function offerModuleHTML() {
  const n = offerCount(), t = offerTier(n), nx = offerNext(n), save = offerSaving();
  const pct = Math.min(100, n / OFFER_MAX.n * 100);
  const h = !t ? 'Buy 1, get 50% off making charges. Buy 2, pay none.' : nx ? 'You’ve unlocked ' + t.pct + '% off. Add ' + (nx.n - n) + ' more design for ' + nx.pct + '% off making charges' : 'You’ve unlocked 100% off making charges';
  return '<div class="of"><div class="of-l"><p class="ov">' + ic('sell', 'xs') + bt('offer', 'kicker') + '</p><h3>' + h + '</h3>' +
    '<p class="d">' + (save ? 'You’re saving <b>' + inr(save) + '</b> on making charges. Applied automatically in your bag.' : 'Applied automatically in your bag. No coupon needed.') + '</p>' +
    '<div class="acts"><button class="btn btn-primary btn-sm" data-act="offer-shop">' + (t && !nx ? 'Shop more offer designs' : 'Shop offer designs') + '</button><button class="text-link" data-act="offer-info">How it works' + ic('chevron_right', 'sm') + '</button></div></div>' +
    '<div class="of-r"><div class="of-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + OFFER_MAX.n + '" aria-valuenow="' + Math.min(n, OFFER_MAX.n) + '" aria-label="Offer designs in your bag"><span style="width:' + pct + '%"></span></div><ol class="of-slots">' + offerSlots() + '</ol></div></div>';
}
function openOfferInfo() {
  const n = offerCount(), t = offerTier(n), save = offerSaving();
  sheetCtx = { kind: 'offer' };
  openOverlay(head('Making charges offer', 'On select designs, applied automatically in your bag.') + '<div class="s-body" data-body>' +
    '<p class="of-now">' + ic(t ? 'check_circle' : 'info', 'sm fill') + '<span><b>' + esc(offerLine(n)) + '</b>' + (save ? '<small>Saving ' + inr(save) + ' on making charges</small>' : '') + '</span></p>' +
    '<table class="of-tbl"><thead><tr><th>Offer designs in bag</th><th>Off on making charges</th></tr></thead><tbody>' +
    OFFER.tiers.map((x, i) => '<tr' + (t && t.n === x.n ? ' class="is-on"' : '') + '><td>' + x.n + (i === OFFER.tiers.length - 1 ? ' or more' : '') + '</td><td>' + x.pct + '%</td></tr>').join('') + '</tbody></table>' +
    '<ul class="of-tc"><li>Look for the “On offer” tag on a design.</li><li>Making charges only; gold, diamond and stone value are charged as usual.</li><li>Applied in your bag automatically; you can still use a coupon where allowed.</li><li>Valid on online orders while the offer lasts. Offers T&amp;Cs apply.</li></ul></div>' +
    '<div class="s-foot"><button class="btn btn-primary" data-act="offer-shop">Shop offer designs</button></div>', { label: 'Making charges offer' });
}
/* Short status after an offer design is added (mini-bag line / toast sub). */
function offerAfterAddLine(p) { return isOfferItem(p) ? offerLine(offerCount()) : ''; }
