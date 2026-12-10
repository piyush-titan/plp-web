/* Mia web PLP · personalised section breakers (S11–S15).
   Signals (production: from the shopper profile / session, all already captured by the site):
   · views      recently viewed SKUs (local storage / profile)     · wish     wishlist SKUs (profile)
   · lastFilters filters applied on this listing last visit        · ringSize last ring size picked (bag / size sheet)
   · lastVisit  days since the previous visit                      · priceWas price when the piece was saved (price drop)
   The prototype seeds a SAMPLE returning shopper (toggle “Returning shopper” in the explorer). */
'use strict';
function persoSeed(on) {
  state.perso = on ? {
    lastFilters: { all: { type: ['Diamond Jewellery'], karat: ['14'] }, earrings: { style: ['Studs'], karat: ['14'] }, rings: { type: ['Diamond Jewellery'] } },
    ringSize: '16.00 MM', lastVisit: 6, priceWas: {}
  } : { lastFilters: {}, ringSize: null, lastVisit: null, priceWas: {} };
  if (!on) return;
  const fine = ALL.filter(p => p.kind === 'fine' && p.stock !== 'store');
  /* Saved pieces with news: one now on offer, one with 1 left, one with a lower price than when saved. */
  const a = fine.find((p, i) => i > 12 && isOfferItem(p)), b = fine.find((p, i) => i > 12 && p.stock === 'low' && p !== a), c = fine.find((p, i) => i > 20 && p !== a && p !== b && p.stock === 'in' && !isOfferItem(p));
  [a, b, c].filter(Boolean).forEach(p => state.wish.add(p.id));
  if (c) state.perso.priceWas[c.id] = Math.round(c.price * 1.08 / 100) * 100;
}
const returning = () => !!(state.perso && state.perso.lastVisit);
const views = () => (state.recent || []).map(id => BYID[id]).filter(Boolean);
/* Affinity from views: most-viewed category + karat + typical price. */
function affinity() {
  const v = views(); if (v.length < 3) return null;
  const top = k => { const c = {}; v.forEach(p => { if (p[k]) c[p[k]] = (c[p[k]] || 0) + 1; }); return Object.keys(c).sort((x, y) => c[y] - c[x])[0]; };
  const prices = v.map(priceOf).sort((x, y) => x - y);
  return { cat: top('cat'), karat: top('karat'), price: prices[Math.floor(prices.length / 2)] };
}
const notSeen = p => state.recent.indexOf(p.id) < 0 && !state.bag[p.id];
function pickedForYou() {
  const a = affinity(); if (!a) return [];
  return base().filter(p => p.kind === 'fine' && p.stock !== 'store' && p.cat === a.cat && notSeen(p))
    .sort((x, y) => (y.karat === a.karat) - (x.karat === a.karat) || Math.abs(priceOf(x) - a.price) - Math.abs(priceOf(y) - a.price)).slice(0, 8);
}
function wishNews() {
  if (!state.loggedIn) return [];
  return [...state.wish].map(id => BYID[id]).filter(Boolean).map(p => {
    const was = state.perso && state.perso.priceWas[p.id];
    if (isOfferItem(p)) return { p, kind: 'offer', label: 'Now on offer · up to 100% off making' };
    if (was && was > p.price) return { p, kind: 'drop', label: 'Price dropped by ' + inr(was - p.price) };
    if (p.stock === 'low') return { p, kind: 'low', label: 'Only 1 left' };
    return null;
  }).filter(Boolean).slice(0, 3);
}
function lastFilters() { const lf = state.perso && state.perso.lastFilters[state.scen]; return lf || null; }
function lfToF(lf) { const f = emptyF(); Object.keys(lf).forEach(k => { if (k === 'price') f.price = Object.assign({}, lf.price); else lf[k].forEach(v => f[k].add(v)); }); return f; }
function lfLabels(lf) { const out = []; Object.keys(lf).forEach(k => { if (k === 'price') out.push(priceLabel(lf.price)); else lf[k].forEach(v => out.push(k === 'karat' ? karatChip(v) : v)); }); return out; }
function inSize() {
  const z = state.perso && state.perso.ringSize; if (!z) return [];
  return ALL.filter(SCEN[state.scen].base).filter(p => needsSize(p) && p.stock !== 'store' && ringSizes(p).indexOf(z) > -1).slice(0, 8);
}
function newSince() {
  if (!returning()) return [];
  const a = affinity(), n = base().filter(p => p.badge === 'New' && p.stock !== 'store' && notSeen(p));
  const mine = a ? n.filter(p => p.cat === a.cat) : [];
  return (mine.length >= 2 ? mine : n).slice(0, 8);
}
const PERSO_MODULES = [
  { id: 'resume', code: 'S11', name: 'Pick up where you left off', goal: 'Conversion · returning', prio: 5, unfiltered: true, ok: () => { const lf = lastFilters(); return !!lf && results(lfToF(lf)).length > 0 && !state.persoDismissed; } },
  { id: 'wishnews', code: 'S12', name: 'Wishlist nudges', goal: 'Conversion · saved', prio: 10, ok: () => !state.store && wishNews().length > 0 },
  { id: 'picked', code: 'S13', name: 'Picked for you', goal: 'Discovery · browsing', prio: 15, unfiltered: true, ok: () => !state.store && pickedForYou().length >= 3 },
  { id: 'insize', code: 'S14', name: 'In your ring size', goal: 'Conversion · fit', prio: 20, ok: () => ['all', 'rings'].indexOf(state.scen) > -1 && !state.f.rsize.size && inSize().length >= 3 },
  { id: 'newsince', code: 'S15', name: 'New since your last visit', goal: 'Discovery · returning', prio: 25, unfiltered: true, ok: () => !state.store && newSince().length >= 2 }
];
const miniCard = (p, tag) => '<button class="mini-card" data-act="pdp" data-id="' + p.id + '"><span class="mc-img"><img src="' + p.imgs[0] + '" alt="" loading="lazy">' + (tag ? '<em class="mc-tag">' + tag + '</em>' : '') + '</span><span>' + inr(priceOf(p)) + '</span><small>' + esc(p.name) + '</small></button>';
function persoHTML(id) {
  switch (id) {
    case 'resume': {
      const lf = lastFilters(), n = results(lfToF(lf)).length;
      return modShell(id, '<div class="pz-resume"><div><p class="ov">' + ic('history', 'xs') + 'Pick up where you left off</p><h3>Still looking for these?</h3>' +
        '<div class="pz-pills">' + lfLabels(lf).map(l => '<span>' + esc(l) + '</span>').join('') + '</div></div>' +
        '<div class="acts"><button class="btn btn-primary btn-sm" data-act="resume-apply">Show ' + plural(n, 'design') + '</button><button class="text-link" data-act="resume-hide">Not now</button></div></div>');
    }
    case 'wishnews': {
      const w = wishNews();
      return modShell(id, '<p class="ov">' + ic('favorite', 'xs') + 'From your wishlist</p><h3>' + (w.length > 1 ? 'Pieces you saved have news' : 'A piece you saved has news') + '</h3>' +
        '<ul class="pz-wish">' + w.map(x => '<li><button class="pz-w-img" data-act="pdp" data-id="' + x.p.id + '"><img src="' + x.p.imgs[0] + '" alt=""></button><div class="pz-w-i"><span class="pz-flag ' + x.kind + '">' + esc(x.label) + '</span><b>' + esc(x.p.name) + '</b><span class="pz-w-p">' + inr(x.p.price) + (x.kind === 'drop' ? '<s>' + inr(state.perso.priceWas[x.p.id]) + '</s>' : '') + '</span></div>' + ctaHTML(x.p) + '</li>').join('') + '</ul>');
    }
    case 'picked': {
      const a = affinity(), list = pickedForYou();
      return modShell(id, '<p class="ov">' + ic('auto_awesome', 'xs') + 'Picked for you</p><h3>More ' + esc(catPlural(a.cat)) + ' like the ones you viewed</h3><p class="d">Based on what you’ve been looking at' + (a.karat ? ': ' + esc(karatChip(a.karat)) : '') + ', around ' + inr(Math.round(a.price / 1000) * 1000) + '.</p><div class="rail-mini">' + list.map(p => miniCard(p)).join('') + '</div>');
    }
    case 'insize': {
      const z = state.perso.ringSize, list = inSize();
      return modShell(id, '<p class="ov">' + ic('straighten', 'xs') + 'In your ring size</p><h3>Rings ready in size ' + esc(z.replace(' MM', ' mm')) + '</h3><p class="d">The size you picked last time. Change it any time in the size step.</p><div class="rail-mini">' + list.map(p => miniCard(p)).join('') + '</div>' +
        '<div class="acts"><button class="btn btn-secondary btn-sm" data-act="insize-all">See all rings in my size</button></div>');
    }
    case 'newsince': {
      const list = newSince(), a = affinity(), d = state.perso.lastVisit;
      return modShell(id, '<p class="ov">' + ic('fiber_new', 'xs') + 'New since your last visit</p><h3>' + plural(list.length, 'new design') + (a ? ' in ' + esc(catPlural(a.cat)) : '') + '</h3><p class="d">Added in the ' + d + ' days since you were here.</p><div class="rail-mini">' + list.map(p => miniCard(p, 'New')).join('') + '</div>' +
        '<div class="acts"><button class="btn btn-secondary btn-sm" data-act="newsince-all">See all new arrivals</button></div>');
    }
  }
  return '';
}
const catPlural = c => ({ Earrings: 'earrings', Ring: 'rings', Pendant: 'pendants', Necklace: 'necklaces', Bangle: 'bangles', Bracelet: 'bracelets', Chain: 'chains' }[c] || (c ? c.toLowerCase() : 'designs'));
