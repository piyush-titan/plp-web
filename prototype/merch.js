/* Mia web PLP · merchandising config: smart filters, product ribbons, eSpots, trust strip.
   Everything here is CMS-configurable per category in production (Business Manager / content slots). */
'use strict';

/* ---------------- Filter usage (GA4 “Mia Live · Filters”, 1 Jan – 4 Dec 2026, event count) ----------------
   Generated from download (13).csv. Drives: rail group order, which groups open by default, value order in long lists,
   smart-filter chips and the two quick slots in the mobile pill. Only values present in the live filters are kept;
   “Finger Ring” is counted under “Ring” (no separate live value). Refresh quarterly from GA. */
const GA_USAGE = {"groups": {"karat": 765546, "type": 673913, "style": 368768, "cat": 340416, "metal": 228939, "shopFor": 164888, "price": 143455, "avail": 82192, "colour": 57846, "rsize": 30817, "weight": 6775, "clarity": 6026}, "values": {"karat": {"18": 342751, "22": 147313, "14": 130777, "9": 109479, "24": 20856, "925": 12570, "999": 1224}, "type": {"Gold Jewellery": 331060, "Diamond Jewellery": 209406, "Silver Jewellery": 81371, "Jewellery with Gemstones": 48900, "Platinum Jewellery": 1848, "Coins": 1252}, "metal": {"Gold": 174022, "Silver": 49936, "Platinum and Gold": 4981}, "style": {"Studs": 152915, "Hoops": 88205, "Drops": 86589, "Jhumka": 12677, "Hoop": 4853, "Stud": 2112, "Jhumkas": 1656, "Sui Dhaaga": 1494, "Drop/ Danglers": 1469, "Bali, Hoops": 952, "Two way Hoops": 800, "Oreange Peel,Hoops": 761, "Lever Back Hoops": 558, "Studs,ear climbers": 432, "Ear Cuff": 356, "Studs, Single studs": 279, "Studs, Drops, Toi Moi": 258, "Sui dhaaga": 238, "Studs, Ear Climbers": 180, "Locket": 57}, "shopFor": {"Women": 92118, "Men": 40840, "Unisex": 24245, "Kids": 6539}, "cat": {"Earrings": 68761, "Ring": 48592, "Chain": 40007, "Necklace": 35500, "Bracelet": 30548, "Bangle": 27113, "Pendant": 21295, "Earrings & Necklace Set": 14106, "Anklet": 10210, "Earrings & Pendant Set": 8324, "Charm": 5707, "Mangalsutra": 5441, "Nose Pin": 3461, "Kada": 3222, "Toe Rings": 2514, "Cufflinks": 1400, "Brooch": 840, "Coin": 420, "Silver Idol": 83}, "avail": {"storeOnly": 66129, "inStock": 15301}, "price": {"u10": 54156, "10-25": 48828, "25-50": 22807, "50-1l": 10343, "a1l": 7270}, "colour": {"Yellow": 21076, "Rose": 9306, "Gold": 7789, "Silver": 4338, "Yellow and White": 4221, "Yellow and Rose": 3627, "White and Rose": 2974, "Yellow White and Rose": 1397, "White": 813}, "clarity": {"I2": 3786, "I1/I2": 1315, "SI2": 698}, "rsize": {"18.00 MM": 2534, "17.20 MM": 2506, "16.00 MM": 2392, "15.60 MM": 2335, "19.10 MM": 2044, "19.50 MM": 1793, "17.60 MM": 1444, "16.40 MM": 1404, "18.80 MM": 1392, "16.80 MM": 1343, "19.90 MM": 1264, "18.40 MM": 776}, "weight": {"1 GM": 1894, "0.5 GM": 1672, "10 GM": 1098, "5 GM": 728, "2 GM": 703, "25 GM": 306, "50 GM": 170, "50 Gm": 101, "8 GM": 72}}};

/* How filters are presented (data-led, values and labels stay exactly as the live site):
   · Groups ordered by usage, most-used first. Ties keep the live order.
   · The 3 most-used groups on a page open by default; the rest stay collapsed (plus any group with a selection).
   · Scale-type groups (Karatage, Size, Weight, Price) keep their natural order; list-type groups sort by usage,
     so the 6 shown before “Show all” are the 6 most used. */
const ORDINAL = new Set(['karat', 'rsize', 'weight', 'price']);
const OPEN_BY_DEFAULT = 3;
const groupUse = k => GA_USAGE.groups[k] || 0;
const valueUse = (k, v) => (GA_USAGE.values[k] || {})[v] || 0;
const orderGroups = gs => gs.slice().sort((a, b) => groupUse(b.key) - groupUse(a.key));
const orderValues = (key, vals) => ORDINAL.has(key) ? vals : vals.slice().sort((a, b) => valueUse(key, b.v) - valueUse(key, a.v));

/* ---------------- Smart filters (chip row above the grid) ----------------
   Built per page from GA_USAGE: the most-used filter values that exist on this page, max 10, max 3 per filter group
   (so the row mixes sections), one chip per label.
   Values that would keep ≥80% of the page (e.g. “Women” on All Jewellery) are skipped: they don't narrow anything.
   Kinds: facet key · 'band' (Price preset) · 'flag' (storeOnly). SMART_PIN[page] overrides the list for campaigns. */
const SMART_MAX = 10, SMART_PER_GROUP = 3;
const SMART_PIN = {};
const CHIP_LABEL = { type: { 'Gold Jewellery': 'Gold', 'Diamond Jewellery': 'Diamond', 'Silver Jewellery': 'Silver', 'Jewellery with Gemstones': 'Gemstones', 'Platinum Jewellery': 'Platinum' }, cat: { Ring: 'Rings', Pendant: 'Pendants', Bangle: 'Bangles', Bracelet: 'Bracelets', Necklace: 'Necklaces', Chain: 'Chains', Anklet: 'Anklets' }, shopFor: { Men: 'For men', Kids: 'For kids', Unisex: 'Unisex', Women: 'For women' }, colour: { Rose: 'Rose gold', Yellow: 'Yellow gold', White: 'White gold' } };
const chipLabel = (k, v) => k === 'karat' ? karatChip(v) : (CHIP_LABEL[k] && CHIP_LABEL[k][v]) || v;
function smartFor(scen) {
  if (SMART_PIN[scen]) return SMART_PIN[scen];
  const l = LIVE[scen]; if (!l) return [];
  const c = [];
  orderGroups(l.groups).forEach(g => {
    if (g.key === 'price') PRICE_BANDS.forEach(b => c.push([b.label, 'band', b.id, valueUse('price', b.id)]));
    else if (g.key === 'avail') c.push(['In store only', 'flag', 'storeOnly', valueUse('avail', 'storeOnly')]);
    else if (FACET[g.key]) g.vals.forEach(x => { if (!(x.n && l.count && x.n / l.count >= 0.8)) c.push([chipLabel(g.key, x.v), g.key, x.v, valueUse(g.key, x.v)]); });
  });
  const seen = new Set(), per = {}, grp = x => x[1] === 'flag' ? 'avail' : x[1] === 'band' ? 'price' : x[1];
  return c.filter(x => x[3] > 0).sort((a, b) => b[3] - a[3])
    .filter(x => !seen.has(x[0]) && (per[grp(x)] || 0) < SMART_PER_GROUP && seen.add(x[0]) && (per[grp(x)] = (per[grp(x)] || 0) + 1))
    .slice(0, SMART_MAX);
}

/* ---------------- Product ribbons ----------------
   One ribbon per card, first match wins (order = priority). In production: a product attribute / price-book rule. */
/* Tags: horizontal ribbon flush to the image's top-left, solid then fading right; glyph + uppercase label centred. Colour per type. */
const RIBBONS = [
  { id: 'mc', label: 'On offer', icon: 'sell', test: p => isOfferItem(p) },
  { id: 'bestseller', label: 'Best Seller', icon: 'star', test: p => p.badge === 'Bestseller' },
  { id: 'new', label: 'New', icon: 'auto_awesome', test: p => p.badge === 'New' },
  { id: 'offer', label: p => p.offer.type === 'flat' ? p.offer.pct + '% Off' : 'Making ' + p.offer.pct + '% Off', icon: 'sell', test: p => !!p.offer }
];
function ribbonOf(p) {
  const r = p.stock === 'store' ? { id: 'store', label: 'In store', icon: 'storefront' } : RIBBONS.find(x => x.test(p)); if (!r) return '';
  return '<span class="ribbon rb-' + r.id + '"><span class="rb-t">' + esc(typeof r.label === 'function' ? r.label(p) : r.label) + ic(r.icon, 'fill') + '</span></span>';
}

/* ---------------- eSpots ----------------
   Content slots managed in the CMS. Top slot sits above the title; grid slots are placed BEFORE a product index
   and never count as products, so ?page=N stays stable. span: 1 (one tile) · 2 (two tiles) · 'full' (whole row). */
const IMG = id => (BYID[id] && BYID[id].imgs[1]) || (BYID[id] && BYID[id].imgs[0]);
/* Top eSpot = short strip artwork only (text in the image), recomposed from the live homepage hero. Height capped so row 1 stays in view. */
const ESPOT_TOP = { title: 'Gifts for the wedding & beyond · natural diamond jewellery from ₹4,999', desk: 'assets/wedding-gift-strip-desktop.jpg', mob: 'assets/wedding-gift-strip-mobile.jpg' };
/* Grid eSpots. anchor = insert before this product (0-based). size = tile footprint per breakpoint (m · t · d),
   or 'row' for a full-width banner. layout.js resolves the real size and position for the live column count. */
const ESPOTS = [
  { id: 'es-cupid', anchor: 5, size: '1x1', kicker: 'New in', title: 'The Cupid Edit', cta: 'Explore', img: () => IMG('p9') },
  { id: 'es-fiora', anchor: 15, size: { m: '2x1', t: '2x1', d: '2x2' }, kicker: 'Mia Fiora', title: 'Stack it, gift it, keep it', cta: 'Shop the collection', img: () => IMG('p12') },
  { id: 'es-gifts', anchor: 34, size: 'row', kicker: 'Gifting', title: 'Gifts under ₹10K, ready to wrap', cta: 'Shop gifts', img: () => IMG('p20'), act: 'band', v: 'u10' }
];
/* Content modules (section breakers) use a row rhythm: first after row 2, then every 4 rows, full-width. */
const MODULE_RHYTHM = { firstRow: 2, everyRows: 4, size: 'row' };
const ESPOT_RULES = { minGapRows: 1, minRow: 1 };
const espotsOn = () => !state.store && appliedCount() < 2;
/* cell = the placement from planGrid(): { w, h, solo, banner, req } */
function espotHTML(e, where, cell) {
  if (where === 'top') {
    const tag = state.espotLabels ? '<span class="es-tag">eSpot · top banner</span>' : '';
    return '<a href="#" class="espot es-top es-art" data-act="toast" data-msg="Opens the wedding gifts edit" aria-label="' + esc(e.title) + '"><picture><source media="(max-width: 767px)" srcset="' + e.mob + '"><img src="' + e.desk + '" alt="' + esc(e.title) + '" decoding="async"></picture>' + tag + '</a>';
  }
  cell = cell || { w: 1, h: 1, solo: false, banner: false, req: '1x1' };
  const got = cell.banner ? 'row' : cell.w + 'x' + cell.h;
  const label = state.espotLabels ? '<span class="es-tag">eSpot · ' + (cell.banner ? 'full row' : got) + (cell.req !== got && !cell.banner ? ' (set ' + cell.req + ')' : '') + '</span>' : '';
  const act = e.act === 'band' ? ' data-act="espot-band" data-band="' + e.v + '"' : ' data-act="toast" data-msg="Opens ' + esc(e.title) + '"';
  const cls = 'espot bk ' + (cell.banner ? 'es-full' : 'es-tile') + (cell.solo ? ' is-solo' : '');
  const style = cell.solo ? 'grid-column:1/-1;' : 'grid-column:span ' + cell.w + ';';
  return '<a href="#" class="' + cls + '" data-espot="' + e.id + '" style="' + style + (cell.h > 1 ? 'grid-row:span ' + cell.h + ';' : '') + '--rows:' + cell.h + '"' + act + '><img src="' + e.img() + '" alt="" loading="lazy" decoding="async"><span class="es-txt"><small>' + esc(e.kicker) + '</small><b>' + esc(e.title) + '</b><em>' + esc(e.cta) + ' →</em></span>' + label + '</a>';
}

/* ---------------- Trust strip (auto-scrolling marquee) ----------------
   Items are rendered twice so the CSS loop is seamless; the second copy is hidden from screen readers. */
const TRUST = [['verified', 'BIS hallmarked gold'], ['diamond', 'Certified natural diamonds'], ['workspace_premium', 'A Tata product'], ['currency_rupee', 'Lifetime exchange*'], ['assignment_return', 'Easy Returns*'], ['local_shipping', 'Free shipping'], ['storefront', 'Try it at a Mia store']];
function trustHTML() {
  const items = hide => TRUST.map(t => '<li class="tr-item"' + (hide ? ' aria-hidden="true"' : '') + '>' + ic(t[0], 'sm') + '<span>' + t[1] + '</span></li>').join('');
  return '<div class="trust" role="region" aria-label="Why shop with Mia" tabindex="0"><ul class="tr-track">' + items(false) + items(true) + '</ul></div>';
}
