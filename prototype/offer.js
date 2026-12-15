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
  makingPct: 0.23   /* SAMPLE: making charges ≈ 23% of price, from the live cart's savings (production: price breakup) */
};
const isOfferItem = p => OFFER.eligible(p);
const offerItems = () => Object.keys(state.bag).filter(id => isOfferItem(BYID[id]));
const offerCount = () => offerItems().reduce((s, id) => s + state.bag[id], 0);
const offerTier = n => OFFER.tiers.filter(t => n >= t.n).pop() || null;
const offerNext = n => OFFER.tiers.find(t => n < t.n) || null;
const makingOf = p => Math.round(priceOf(p) * OFFER.makingPct);
function offerSaving() { const t = offerTier(offerCount()); return t ? offerItems().reduce((s, id) => s + makingOf(BYID[id]) * state.bag[id] * t.pct / 100, 0) : 0; }
const OFFER_MAX = OFFER.tiers[OFFER.tiers.length - 1];
/* Copy and states are the live /cart “Offers & Discounts” card, word for word (checked 15 Dec 2026):
   0 items  · Unlock Savings / Add products to your cart to unlock discounts · Next Offer / 50% Off on making charges
             · Cart Value ₹0 · Unlock Discounts / Add 1 more item to unlock 50% Off
   1 item   · Active Discount / 50% off on making charges · Next Offer / 100% Off on making charges
             · Cart Value · You're Saving ₹x / Add 1 more item to unlock 100% Off
   2+ items · Active Discount / 100% off on making charges · [Maximum Discount Unlocked] · Cart Value · You're Saving ₹x
   Bar: 0 → 2 items. View Details = tier table (No. of items · Off on making charges). Explore Applicable Products = offer listing. */
const ofx = k => typeof bt === 'function' ? bt('offer', k) : { title: 'Offers &amp; Discounts', sub: 'Applicable only on Select Products', cta: 'Explore Applicable Products' }[k];   /* bag page has no CMS layer */
const offerValue = () => offerItems().reduce((s, id) => s + priceOf(BYID[id]) * state.bag[id], 0);
function offerLine(n) {
  const nx = offerNext(n), t = offerTier(n);
  if (!t) return 'Add ' + nx.n + ' more item to unlock ' + nx.pct + '% Off';
  if (nx) return t.pct + '% off on making charges · Add ' + (nx.n - n) + ' more item to unlock ' + nx.pct + '% Off';
  return t.pct + '% off on making charges · Maximum Discount Unlocked';
}
function offerCardHTML() {
  const n = offerCount(), t = offerTier(n), nx = offerNext(n), save = offerSaving(), cap = OFFER_MAX.n, shown = Math.min(n, cap);
  const left = t ? '<span class="oc-k">Active Discount</span><b class="oc-on">' + t.pct + '% off on making charges</b>' : '<span class="oc-k">Unlock Savings</span><b>Add products to your cart to unlock discounts</b>';
  const right = nx ? '<span class="oc-k">Next Offer</span><b>' + nx.pct + '% Off on making charges</b>' : '<span class="oc-max">Maximum Discount Unlocked</span>';
  return '<div class="oc">' +
    '<div class="oc-h"><div class="mh"><h3>' + ofx('title') + ' <button class="oc-dt" data-act="offer-info">View Details</button></h3><p class="mh-sub">' + ofx('sub') + '</p></div>' +
      '<button class="btn btn-primary btn-sm" data-act="offer-shop">' + ofx('cta') + '</button></div>' +
    '<div class="oc-row"><div>' + left + '</div><div class="oc-r">' + right + '</div></div>' +
    '<div class="oc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + cap + '" aria-valuenow="' + shown + '" aria-label="Offer items in your bag"><span style="width:' + (shown / cap * 100) + '%"></span></div>' +
    '<div class="oc-row oc-ends"><span>' + plural(shown, 'item') + '</span><span>' + plural(cap, 'item') + '</span></div>' +
    '<div class="oc-row oc-foot"><div><span class="oc-cv">Cart Value <small>(for Discount Applicable Products)</small></span><b class="oc-val">' + inr(offerValue()) + '</b></div>' +
      '<div class="oc-r">' + (save ? '<b class="oc-on">You’re Saving ' + inr(save) + '</b>' : '<b class="oc-on">Unlock Discounts</b>') + (nx ? '<small>Add ' + (nx.n - n) + ' more item to unlock ' + nx.pct + '% Off</small>' : '') + '</div></div>' +
  '</div>';
}
function openOfferInfo() {
  sheetCtx = { kind: 'offer' };
  openOverlay(head('Offers & Discounts', 'Applicable only on Select Products') + '<div class="s-body" data-body>' +
    '<table class="of-tbl"><thead><tr><th>No. of items</th><th>Off on making charges</th></tr></thead><tbody>' +
    OFFER.tiers.map((x, i) => '<tr' + (offerTier(offerCount()) && offerTier(offerCount()).n === x.n ? ' class="is-on"' : '') + '><td>' + plural(x.n, 'item') + (i === OFFER.tiers.length - 1 ? '+' : '') + '</td><td>' + x.pct + '%</td></tr>').join('') + '</tbody></table></div>' +
    '<div class="s-foot"><button class="btn btn-primary" data-act="offer-shop">Explore Applicable Products</button></div>', { label: 'Offers & Discounts' });
}
/* Short status after an offer design is added (mini-bag line / toast sub). */
function offerAfterAddLine(p) { return isOfferItem(p) ? offerLine(offerCount()) : ''; }
