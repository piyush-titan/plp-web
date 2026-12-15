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
   Fixed per page from GA4 “Filter usage – FY” (Mia Live, 1 Apr – 11 Dec 2026, Total users per filter value on each page).
   See PLP-Filter-Usage-Analysis.md §6. Rules, applied once per page and reviewed each quarter:
   · a value earns a chip when ≥5% of the page's filtering users pick it (the break in the data on every page);
   · skip values that don't narrow: Shop For “Women” (87–97% of designs on every listing) and the page's own category;
   · one chip per label (Metal “Silver” folds into Jewellery Type “Silver”), max 8, ordered by usage;
   · All Jewellery (22 filtering users) borrows from the other pages (see its entry); no data (Coins, Gift Cards) → no chips.
   Row = [label, facet key, live value, % of filtering users]. Kinds: facet key · 'band' (Price preset) · 'flag' (storeOnly).
   SMART_PIN[page] overrides a page for campaigns. A chip only shows if it returns designs (chipHas). */
const SMART_FY = {
  "Earrings": [["18 KT", "karat", "18", 35.3], ["Studs", "style", "Studs", 29.3], ["Diamond", "type", "Diamond Jewellery", 20.1], ["Hoops", "style", "Hoops", 19.1], ["Gold", "metal", "Gold", 14.8], ["Drops", "style", "Drops", 10.3], ["Plain gold", "type", "Gold Jewellery", 10.2], ["22 KT", "karat", "22", 5.4]],
  "Rings": [["18 KT", "karat", "18", 34.4], ["Plain gold", "type", "Gold Jewellery", 31.9], ["Diamond", "type", "Diamond Jewellery", 29.6], ["14 KT", "karat", "14", 18.0], ["Gold", "metal", "Gold", 10.0], ["Silver", "type", "Silver Jewellery", 8.5]],
  "Bracelets": [["18 KT", "karat", "18", 42.9], ["Diamond", "type", "Diamond Jewellery", 21.9], ["Gold", "metal", "Gold", 13.2], ["Plain gold", "type", "Gold Jewellery", 11.8], ["Silver", "type", "Silver Jewellery", 7.9], ["14 KT", "karat", "14", 6.0], ["22 KT", "karat", "22", 5.9]],
  "Bangles": [["18 KT", "karat", "18", 58.6], ["22 KT", "karat", "22", 56.0], ["Diamond", "type", "Diamond Jewellery", 10.6]],
  "Necklace": [["Plain gold", "type", "Gold Jewellery", 44.2], ["18 KT", "karat", "18", 29.8], ["Diamond", "type", "Diamond Jewellery", 20.2], ["9 KT", "karat", "9", 10.0], ["Gold", "metal", "Gold", 9.8], ["14 KT", "karat", "14", 6.2]],
  "Pendants": [["Plain gold", "type", "Gold Jewellery", 37.1], ["14 KT", "karat", "14", 28.6], ["Gemstones", "type", "Jewellery with Gemstones", 17.9], ["Silver", "type", "Silver Jewellery", 14.6], ["Gold", "metal", "Gold", 13.4], ["18 KT", "karat", "18", 10.4], ["Diamond", "type", "Diamond Jewellery", 6.7], ["22 KT", "karat", "22", 6.7]],
  "Mangalsutra": [["18 KT", "karat", "18", 57.0], ["22 KT", "karat", "22", 37.3], ["Plain gold", "type", "Gold Jewellery", 26.8], ["Diamond", "type", "Diamond Jewellery", 20.8]],
  "Silver Jewellery": [["For men", "shopFor", "Men", 23.9], ["Bracelets", "cat", "Bracelet", 22.3], ["Earrings", "cat", "Earrings", 17.3], ["Chains", "cat", "Chain", 15.8], ["Rings", "cat", "Ring", 14.4], ["Bangles", "cat", "Bangle", 13.6], ["Earrings & Necklace Set", "cat", "Earrings & Necklace Set", 13.3], ["Necklaces", "cat", "Necklace", 13.0]],
  "Collections": [["Plain gold", "type", "Gold Jewellery", 27.7], ["Diamond", "type", "Diamond Jewellery", 15.5], ["14 KT", "karat", "14", 13.9], ["Earrings", "cat", "Earrings", 13.5], ["18 KT", "karat", "18", 12.1], ["Necklaces", "cat", "Necklace", 9.9], ["Gold", "metal", "Gold", 8.1], ["Rings", "cat", "Ring", 7.4]],
  "Gifting": [["Gold", "metal", "Gold", 31.7], ["Plain gold", "type", "Gold Jewellery", 25.6], ["18 KT", "karat", "18", 16.7], ["Diamond", "type", "Diamond Jewellery", 15.0], ["14 KT", "karat", "14", 11.1], ["Earrings", "cat", "Earrings", 10.8], ["Gemstones", "type", "Jewellery with Gemstones", 10.7], ["Bracelets", "cat", "Bracelet", 9.2]],
  /* All Jewellery has only 22 filtering users, so its row is derived from the other 12 pages (442,583 filtering users):
     3 category chips (category = ~1/3 of selections on the mixed pages Collections, Gifting and All Jewellery; ranked by
     Collections + Gifting use) + 5 material chips (pooled % across all pages; each passes 5% on 9–11 of 12 pages). */
  "All Jewellery": [["18 KT", "karat", "18", 33.8], ["Plain gold", "type", "Gold Jewellery", 24.9], ["Diamond", "type", "Diamond Jewellery", 20.9], ["Earrings", "cat", "Earrings", 13.0], ["Rings", "cat", "Ring", 11.6], ["Gold", "metal", "Gold", 10.5], ["Necklaces", "cat", "Necklace", 9.6], ["14 KT", "karat", "14", 8.9]],
  "Bracelets & Bangles": [["18 KT", "karat", "18", 44.2], ["Diamond", "type", "Diamond Jewellery", 22.9], ["Gold", "metal", "Gold", 16.7], ["Plain gold", "type", "Gold Jewellery", 12.6], ["14 KT", "karat", "14", 7.1], ["22 KT", "karat", "22", 6.4], ["Bracelets", "cat", "Bracelet", 5.3]],
  "Necklaces & Pendants": [["Plain gold", "type", "Gold Jewellery", 43.0], ["18 KT", "karat", "18", 35.9], ["Diamond", "type", "Diamond Jewellery", 23.8], ["Gold", "metal", "Gold", 9.3], ["14 KT", "karat", "14", 5.4], ["Drops", "style", "Drops", 5.4], ["Necklaces", "cat", "Necklace", 5.3], ["22 KT", "karat", "22", 5.0]]
};
const SMART_PAGE = { all: 'All Jewellery', earrings: 'Earrings', rings: 'Rings', silver: 'Silver Jewellery', bracelets: 'Bracelets', bangles: 'Bangles', necklace: 'Necklace', pendants: 'Pendants', mangalsutra: 'Mangalsutra', bb: 'Bracelets & Bangles', np: 'Necklaces & Pendants', collections: 'Collections', gifting: 'Gifting' };
const SMART_PIN = {};
function smartFor(scen) {
  if (SMART_PIN[scen]) return SMART_PIN[scen];
  return (SMART_FY[SMART_PAGE[scen]] || []).map(c => [c[0], c[1], c[2], c[3]]);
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
/* Artwork = the live site's own banners, text and CTA inside the image. Nothing is drawn on top (no gradient, no copy).
   art.m = mobile (< 768 px), art.d = tablet / desktop. title = alt text + where it links. Sizes match the artwork's shape
   (portrait hero ≈ 2:3 → 1×1 / 2×2 tiles; wide hero ≈ 2.2:1 → full row), so nothing important is cropped. */
const ESPOTS = [
  { id: 'es-festive', anchor: 5, size: '1x1', title: 'Festive Magic', art: { m: 'assets/espot-festive.jpg', d: 'assets/espot-festive.jpg' } },
  { id: 'es-9kt', anchor: 15, size: '2x2', title: 'Styling essentials in 9kt gold', art: { m: 'assets/9kt-hp3-mobile.jpg', d: 'assets/9kt-hp3-mobile.jpg' } },
  { id: 'es-hornbill', anchor: 34, size: 'row', title: 'The Hornbill Edit, inspired by the spirit of Nagaland', art: { m: 'assets/hornbill26-hp-mobile.jpg', d: 'assets/hornbill26-hp-desktop.jpg' } }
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
  const art = e.art ? '<picture><source media="(max-width: 767px)" srcset="' + e.art.m + '"><img src="' + e.art.d + '" alt="' + esc(e.title) + '" loading="lazy" decoding="async"></picture>' : '<img src="' + e.img() + '" alt="' + esc(e.title) + '" loading="lazy" decoding="async">';
  return '<a href="#" class="' + cls + ' es-art" data-espot="' + e.id + '" aria-label="' + esc(e.title) + '" style="' + style + (cell.h > 1 ? 'grid-row:span ' + cell.h + ';' : '') + '--rows:' + cell.h + '"' + act + '>' + art + label + '</a>';
}

/* ---------------- Trust strip (auto-scrolling marquee) ----------------
   Items are rendered twice so the CSS loop is seamless; the second copy is hidden from screen readers. */
const TRUST = [['verified', 'BIS hallmarked gold'], ['diamond', 'Certified natural diamonds'], ['workspace_premium', 'A Tata product'], ['currency_rupee', 'Lifetime exchange*'], ['assignment_return', 'Easy Returns*'], ['local_shipping', 'Free shipping'], ['storefront', 'Try it at a Mia store']];
function trustHTML() {
  const items = hide => TRUST.map(t => '<li class="tr-item"' + (hide ? ' aria-hidden="true"' : '') + '>' + ic(t[0], 'sm') + '<span>' + t[1] + '</span></li>').join('');
  return '<div class="trust" role="region" aria-label="Why shop with Mia" tabindex="0"><ul class="tr-track">' + items(false) + items(true) + '</ul></div>';
}

/* ---------------- Section breakers: content + look (CMS) ----------------
   Business can change every breaker's copy, background colour, accent and art without a release.
   Fields: kicker · title · desc · cta (text; {tokens} are filled by the front end) · bg (surface colour) · accent (kicker colour)
   · img (art photo; shown beside the copy on text breakers: exchange, expert, gift).
   A season (BREAKER_SEASONS) layers on top for a date range: its look applies to every breaker, its copy to the ones it names.
   In production the active season = the one whose dates include today; the explorer lets you force one. */
/* Default palette: one warm, quiet family (ivory · sand · champagne · blush), each a step off the page background so the
   breaker reads as its own section without shouting. Text stays ink; only the kicker carries the brand pink. */
const BREAKER_CMS = {
  budget: { kicker: 'Shop by budget', title: 'What would you like to spend?', bg: '#F7F1EA' },
  set: { kicker: 'Complete the set', title: '{name}, made to be worn together', desc: 'Matching pieces from the same collection.', cta: 'Add set · {total}', bg: '#F9EFEF' },
  exchange: { kicker: 'Gold exchange', title: 'Old gold, new design', desc: 'Bring gold from any jeweller to a Mia store. We value it in front of you and put it towards anything here.', cta: 'Book a free valuation', bg: '#F7F0E4', img: () => IMG('p16') },
  expert: { kicker: 'Mia experts · 10 am to 9 pm', title: 'Can’t decide? Ask someone who knows', desc: 'Sizes, styling, gifting: a jewellery expert will call you back.', cta: 'Request a call', bg: '#F5F0EB' },
  recent: { kicker: 'Recently viewed', title: 'Still thinking about these?', bg: '#F8F3EE' },
  gift: { kicker: 'Gifting', title: 'Who’s it for?', desc: 'Find something they’ll love, by who it’s for and what you’d like to spend.', bg: '#FAEEEF' },
  offer: { kicker: 'Offer on select designs', bg: '#FBEFF1' },
  resume: { kicker: 'Pick up where you left off', title: 'Still looking for these?', bg: '#F6F1EA' },
  wishnews: { kicker: 'From your wishlist', title: 'Pieces you saved have news', titleOne: 'A piece you saved has news', bg: '#FAEEF0' },
  picked: { kicker: 'Picked for you', title: 'More {cat} like the ones you viewed', bg: '#F7F1E9' },
  insize: { kicker: 'In your ring size', title: 'Rings ready in size {size}', desc: 'The size you picked last time. Change it any time in the size step.', cta: 'See all rings in my size', bg: '#F8F0EC' },
  newsince: { kicker: 'New since your last visit', cta: 'See all new arrivals', bg: '#F6F0EA' }
};
const BREAKER_SEASONS = {
  wedding: { name: 'Wedding season', dates: '1 Nov – 15 Feb', look: { bg: '#F6E7DA', accent: '#8C4A2B', img: () => IMG('p9') },
    copy: { gift: { kicker: 'Wedding gifting', title: 'Gifts for the wedding & beyond', desc: 'For the bride, the bridesmaids and everyone on the guest list.' }, exchange: { title: 'Turn old gold into wedding jewellery' }, expert: { title: 'Planning wedding jewellery? Talk to us' } } },
  diwali: { name: 'Diwali & Dhanteras', dates: '15 Oct – 5 Nov', look: { bg: '#FBEEDA', accent: '#94540A', img: () => IMG('p12') },
    copy: { exchange: { kicker: 'Dhanteras gold exchange', title: 'This Dhanteras, swap old gold for new' }, budget: { title: 'Festive gifts at every budget' }, gift: { kicker: 'Diwali gifting', title: 'Gifts that light up Diwali' } } },
  valentine: { name: 'Valentine’s', dates: '1 – 14 Feb', look: { bg: '#FBE6EA', accent: '#B02E4C', img: () => IMG('p5') },
    copy: { gift: { kicker: 'Valentine’s gifting', title: 'Say it with something that lasts' }, set: { title: 'A pair for the two of you' } } }
};
const ART_BREAKERS = new Set(['exchange', 'expert', 'gift']);
function bk(id) {
  const s = BREAKER_SEASONS[state.season];
  return Object.assign({}, BREAKER_CMS[id] || {}, s ? s.look : {}, s && s.copy ? s.copy[id] || {} : {});
}
/* Breaker text from the CMS with {tokens} filled in (escaped). */
function bt(id, key, vars) {
  const v = bk(id)[key]; if (!v) return '';
  return esc(v).replace(/\{(\w+)\}/g, (m, k) => vars && vars[k] != null ? vars[k] : m);
}
