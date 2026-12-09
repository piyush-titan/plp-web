/* Mia web PLP · Visual search ("Similar designs" from a tile, or "Search by photo" from the header camera).
   Same flow as miabytanishq.com today: upload a photo (≤ 5 MB) → photo shown with a match frame → Best matches
   as product cards with Add to bag + wishlist. Redesigned to the PLP theme: one panel, equal-size cards, no overflow.

   Layout · desktop/laptop: wide right panel (photo column 264 px, sticky | results 3 across)
            tablet: right panel full width, 3 across · mobile: full-height bottom sheet, photo strip + 2 across.
   States  · empty (camera entry) → analysing → results · errors: too big · not an image · no match · failed.
   Production: POST the image (or SKU) to the visual-search API; it returns SKUs ranked by similarity + detected category. */
'use strict';
const VS_MAX_MB = 5, VS_TYPES = /^image\/(jpeg|png|webp|heic|heif)$/;
let vsUrl = null;   /* object URL of the uploaded photo, revoked when replaced */

/* Search area (crop) on the photo, in % of the photo: { x, y, w, h }. Only this area is sent to the API.
   Photos can contain several pieces: the API returns detected regions ("spots"); tapping a spot moves the frame there. */
const VS_MIN = 16;                                   /* smallest area, % of the photo side */
const VS_FULL = () => ({ x: 12, y: 12, w: 76, h: 76 });
/* SAMPLE detection for uploaded photos (production: from the API response). */
const VS_SPOTS = [{ x: 30, y: 46, w: 40, h: 34, cat: 'Earrings' }, { x: 8, y: 6, w: 44, h: 38, cat: 'Necklace' }, { x: 60, y: 6, w: 32, h: 30, cat: 'Ring' }];
const vsSpotAt = b => { if (!b) return null; let best = null, d = Infinity; (sheetCtx.spots || []).forEach((s, i) => { const k = Math.hypot(s.x + s.w / 2 - b.x - b.w / 2, s.y + s.h / 2 - b.y - b.h / 2); if (k < d) { d = k; best = i; } }); return d < 22 ? best : null; };
function vsMatches(src, box) {
  /* SAMPLE ranking: category of the selected area (or the source product), closest price first;
     moving the area shifts the ranking so the effect is visible. Production: visual-similarity score for the cropped area. */
  const si = vsSpotAt(box), cat = si != null ? sheetCtx.spots[si].cat : (src.cat || 'Earrings'), ref = src.price || 30000;
  const list = ALL.filter(x => x.id !== src.id && x.cat === cat && x.kind === 'fine' && x.stock !== 'store')
    .sort((a, b) => Math.abs(a.price - ref) - Math.abs(b.price - ref));
  const k = box ? Math.round((box.x + box.y * 2 + box.w * 3) / 9) % Math.max(1, list.length) : 0;
  return list.slice(k).concat(list.slice(0, k)).slice(0, 12);
}
/* Entry points. o.product: from a tile · o.photo: { url, name } · neither: camera entry (upload state). */
function openVisual(o) {
  o = o || {};
  sheetCtx = { kind: 'visual', id: o.product ? o.product.id : null, photo: o.photo || null, phase: o.product || o.photo ? 'loading' : 'empty', err: null, cat: 'all', fail: !!o.fail, none: !!o.none, box: VS_FULL(), edit: false };
  sheetCtx.spots = o.photo ? VS_SPOTS.slice() : [];
  if (o.photo && !o.none && !o.fail) sheetCtx.box = Object.assign({}, VS_SPOTS[0]);
  openOverlay(vsHTML(), { label: o.product ? 'Similar designs' : 'Search by photo', full: true, wide: true });
  if (sheetCtx.phase === 'loading' && !o.hold) vsRun();
}
function vsRun() {
  const c = sheetCtx; c.phase = 'loading'; c.err = null; drawVisual();
  later(() => {
    if (!sheetCtx || sheetCtx !== c) return;
    if (c.fail) { c.phase = 'failed'; return drawVisual(); }
    const src = c.id ? BYID[c.id] : { cat: 'Earrings', price: 30000 };
    c.results = c.none ? [] : vsMatches(src, c.box).map(x => x.id);
    c.phase = c.results.length ? 'results' : 'none'; drawVisual();
  }, API_MS() + 400);
}
function drawVisual() { if (sheetCtx && sheetCtx.kind === 'visual') redraw(vsHTML()); }
/* Keep the panel in sync when a card is added to bag / saved (called from refreshTile). */
function refreshVisual() { if (sheetCtx && sheetCtx.kind === 'visual' && sheetCtx.phase === 'results' && $('#sheet').classList.contains('is-on')) drawVisual(); }

function vsHTML() {
  const c = sheetCtx, p = c.id && BYID[c.id];
  const title = p ? 'Similar designs' : 'Search by photo';
  const sub = p ? 'Pieces that share its shape, motif and stones.' : 'Discover similar or identical jewellery from a picture.';
  let body;
  if (c.phase === 'empty') body = vsEmpty();
  else body = '<div class="vs-layout">' + vsSource(p) + '<div class="vs-results">' + vsResults() + '</div></div>';
  return head(title, sub) + '<div class="s-body vs-body" data-body>' + body + '</div>';
}
function vsFileInput(capture) { return '<input type="file" accept="image/*"' + (capture ? ' capture="environment"' : '') + ' data-vs-file hidden>'; }
function vsEmpty() {
  const c = sheetCtx, samples = ALL.filter(x => x.kind === 'fine' && x.stock !== 'store' && x.imgs[0]).filter((x, i, a) => a.findIndex(y => y.cat === x.cat) === i).slice(0, 4);
  return '<div class="vs-empty">' +
    '<label class="vs-drop" data-vs-drop>' + vsFileInput() + '<span class="vs-drop-ic">' + ic('add_photo_alternate') + '</span>' +
    '<b>Drop a photo here, or <u>browse</u></b><small>JPG, PNG or HEIC · up to ' + VS_MAX_MB + ' MB</small></label>' +
    '<div class="vs-btns"><label class="btn btn-primary btn-sm vs-up">' + vsFileInput() + ic('upload', 'sm') + 'Upload photo</label>' +
    '<label class="btn btn-secondary btn-sm vs-cam">' + vsFileInput(true) + ic('photo_camera', 'sm') + 'Take a photo</label></div>' +
    (c.err ? '<p class="vs-err" role="alert">' + ic('error', 'xs') + esc(c.err) + '</p>' : '') +
    '<ul class="vs-tips"><li>' + ic('crop_free', 'xs') + 'Fill the frame with one piece</li><li>' + ic('wb_sunny', 'xs') + 'Good light, plain background</li><li>' + ic('lock', 'xs') + 'Used only for this search</li></ul>' +
    '<div class="vs-samples"><p>Or try one of ours</p><div>' + samples.map(x => '<button data-vs-sample="' + x.id + '" aria-label="Search with ' + esc(x.name) + '"><img src="' + x.imgs[0] + '" alt=""></button>').join('') + '</div></div></div>';
}
const boxStyle = b => 'left:' + b.x + '%;top:' + b.y + '%;width:' + b.w + '%;height:' + b.h + '%';
function vsSource(p) {
  const c = sheetCtx, img = c.photo ? c.photo.url : p.imgs[0], busy = c.phase === 'loading', si = vsSpotAt(c.box);
  const label = si != null ? c.spots[si].cat : (p ? p.cat : 'Area');
  const tag = c.phase === 'results' ? '<span class="vs-tag">' + ic('auto_awesome', 'xs') + esc(label) + (si != null || p ? ' detected' : ' selected') + '</span>' : '';
  const spots = c.phase !== 'empty' ? (c.spots || []).map((s, i) => i === si ? '' : '<button class="vs-spot" style="left:' + (s.x + s.w / 2) + '%;top:' + (s.y + s.h / 2) + '%" data-vs-spot="' + i + '" aria-label="Search the ' + esc(s.cat.toLowerCase()) + ' in this photo"><span></span></button>').join('') : '';
  const frame = '<div class="vs-frame" style="' + boxStyle(c.box) + '" tabindex="0" role="group" aria-label="Search area. Drag to move, drag a corner to resize. Arrow keys move it; Shift + arrows resize.">' +
    ['nw', 'ne', 'sw', 'se'].map(h => '<i data-h="' + h + '"></i>').join('') + (busy ? '<span class="vs-scan" aria-hidden="true"></span>' : '') + '</div>';
  return '<aside class="vs-src' + (c.edit ? ' is-edit' : '') + '"><div class="vs-photo' + (busy ? ' is-busy' : '') + '" data-vs-photo><img src="' + img + '" alt="' + (p ? esc(p.name) : 'Your photo') + '" draggable="false">' + frame + spots + tag + '</div>' +
    '<div class="vs-src-i"><p class="vs-src-k">' + (p ? 'This design' : 'Your photo') + '</p><p class="vs-src-n">' + (p ? esc(p.name) : esc(c.photo.name || 'Uploaded photo')) + '</p>' +
    '<p class="vs-hint">' + ic('crop_free', 'xs') + 'Drag the frame or its corners to focus on one piece' + ((c.spots || []).length > 1 ? ', or tap a dot' : '') + '.</p>' +
    '<div class="vs-src-acts"><button class="vs-edit" data-vs-edit>' + ic(c.edit ? 'check' : 'crop', 'xs') + (c.edit ? 'Done' : 'Adjust area') + '</button>' +
    '<label class="vs-change">' + vsFileInput() + ic('photo_camera', 'xs') + (p ? 'Search with a photo' : 'Change photo') + '</label></div>' +
    (c.err ? '<p class="vs-err" role="alert">' + ic('error', 'xs') + esc(c.err) + '</p>' : '') + '</div></aside>';
}
/* ---------- Frame interaction: move, resize from corners, or draw a new area. Pointer Events + capture; 1:1 tracking
   from where it was grabbed; clamped inside the photo; min size VS_MIN. Search re-runs when the pointer is released. ---------- */
let vsDrag = null, vsT = null;
const clampBox = b => {
  b.w = Math.max(VS_MIN, Math.min(100, b.w)); b.h = Math.max(VS_MIN, Math.min(100, b.h));
  b.x = Math.max(0, Math.min(100 - b.w, b.x)); b.y = Math.max(0, Math.min(100 - b.h, b.y)); return b;
};
const round1 = b => ({ x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, w: Math.round(b.w * 10) / 10, h: Math.round(b.h * 10) / 10 });
function vsSearchSoon() { clearTimeout(vsT); vsT = setTimeout(() => { if (sheetCtx && sheetCtx.kind === 'visual') vsRun(); }, 280); }
document.addEventListener('pointerdown', e => {
  if (!sheetCtx || sheetCtx.kind !== 'visual' || e.button > 0) return;
  const ph = e.target.closest('[data-vs-photo]'); if (!ph || e.target.closest('.vs-spot')) return;
  const f = ph.querySelector('.vs-frame'), r = ph.getBoundingClientRect(), h = e.target.dataset.h || (e.target.closest('.vs-frame') ? 'move' : 'draw');
  const px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100;
  vsDrag = { f, r, h, sx: e.clientX, sy: e.clientY, px, py, b: Object.assign({}, sheetCtx.box), moved: false };
  ph.setPointerCapture(e.pointerId); f.classList.add('is-drag'); ph.classList.add('is-drag'); e.preventDefault();
});
document.addEventListener('pointermove', e => {
  if (!vsDrag) return;
  const d = vsDrag, dx = (e.clientX - d.sx) / d.r.width * 100, dy = (e.clientY - d.sy) / d.r.height * 100, b = Object.assign({}, d.b);
  if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 3) d.moved = true;
  if (d.h === 'move') { b.x += dx; b.y += dy; }
  else if (d.h === 'draw') { const qx = d.px + dx, qy = d.py + dy; b.x = Math.min(d.px, qx); b.y = Math.min(d.py, qy); b.w = Math.abs(qx - d.px); b.h = Math.abs(qy - d.py); }
  else {
    if (d.h.indexOf('w') > -1) { const nx = Math.max(0, Math.min(d.b.x + d.b.w - VS_MIN, d.b.x + dx)); b.w = d.b.w + (d.b.x - nx); b.x = nx; }
    if (d.h.indexOf('e') > -1) b.w = Math.min(100 - d.b.x, d.b.w + dx);
    if (d.h.indexOf('n') > -1) { const ny = Math.max(0, Math.min(d.b.y + d.b.h - VS_MIN, d.b.y + dy)); b.h = d.b.h + (d.b.y - ny); b.y = ny; }
    if (d.h.indexOf('s') > -1) b.h = Math.min(100 - d.b.y, d.b.h + dy);
  }
  d.nb = clampBox(b); d.f.style.cssText = boxStyle(d.nb);
});
function vsEnd() {
  if (!vsDrag) return; const d = vsDrag; vsDrag = null;
  d.f.classList.remove('is-drag'); d.f.parentNode.classList.remove('is-drag');
  if (d.moved && d.nb) { sheetCtx.box = round1(d.nb); vsSearchSoon(); }
}
document.addEventListener('pointerup', vsEnd); document.addEventListener('pointercancel', vsEnd);
document.addEventListener('keydown', e => {
  const f = e.target.closest && e.target.closest('.vs-frame'); if (!f || !sheetCtx || sheetCtx.kind !== 'visual') return;
  const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return;
  e.preventDefault(); const b = Object.assign({}, sheetCtx.box), st = 2;
  if (e.shiftKey) { b.w += k[0] * st; b.h += k[1] * st; } else { b.x += k[0] * st; b.y += k[1] * st; }
  sheetCtx.box = round1(clampBox(b)); f.style.cssText = boxStyle(sheetCtx.box); vsSearchSoon();
});
function vsCard(x) {
  const was = wasOf(x);
  return '<li class="vs-card"><button class="vs-img" data-act="pdp" data-id="' + x.id + '" aria-label="' + esc(x.name) + '">' + ribbonOf(x) + '<img src="' + x.imgs[0] + '" alt="" loading="lazy" decoding="async"></button>' +
    '<div class="vs-i"><p class="vs-price"><b>' + inr(priceOf(x)) + '</b>' + (was ? '<s>' + inr(was) + '</s>' : '') + '</p><h3 class="vs-name">' + esc(x.name) + '</h3><p class="vs-spec">' + esc(specOf(x)) + '</p>' +
    '<div class="cta-row">' + ctaHTML(x) + wishHTML(x) + '</div></div></li>';
}
function vsResults() {
  const c = sheetCtx;
  if (c.phase === 'loading') {
    let sk = ''; for (let i = 0; i < 6; i++) sk += '<li class="vs-card sk-card" aria-hidden="true"><div class="sk vs-img"></div><div class="vs-i"><div class="sk" style="height:14px;width:40%"></div><div class="sk" style="height:12px;width:85%;margin-top:8px"></div><div class="sk" style="height:38px;margin-top:auto;border-radius:999px"></div></div></li>';
    return '<p class="vs-count" role="status"><span class="spinner"></span>Finding pieces like this…</p><ul class="vs-grid">' + sk + '</ul>';
  }
  if (c.phase === 'failed') return '<div class="vs-state" role="alert"><h3>Couldn’t search right now</h3><p>Check your connection and try again. Your photo is still here.</p><div class="row"><button class="btn btn-primary btn-sm" data-vs-retry>Try again</button></div></div>';
  if (c.phase === 'none') return '<div class="vs-state"><h3>No close match yet</h3><p>Try a sharper photo with the piece filling the frame, or browse the category.</p><div class="row"><label class="btn btn-primary btn-sm">' + vsFileInput() + 'Try another photo</label><button class="btn btn-secondary btn-sm" data-act="lead" data-kind="expert">Ask a Mia expert</button></div></div>';
  const all = (c.results || []).map(id => BYID[id]), cats = [...new Set(all.map(x => x.cat))];
  const list = c.cat === 'all' ? all : all.filter(x => x.cat === c.cat);
  return '<div class="vs-top"><p class="vs-count"><b>Best matches</b> ' + list.length + '</p>' +
    (cats.length > 1 ? '<div class="vs-cats">' + ['all'].concat(cats).map(k => '<button class="chip' + (c.cat === k ? ' is-on' : '') + '" data-vs-cat="' + k + '">' + (k === 'all' ? 'All' : esc(k)) + '</button>').join('') + '</div>' : '') + '</div>' +
    '<ul class="vs-grid">' + list.map(vsCard).join('') + '</ul>';
}
function vsTakeFile(f) {
  const c = sheetCtx; if (!c || c.kind !== 'visual' || !f) return;
  if (!VS_TYPES.test(f.type)) { c.err = 'That file isn’t a photo. Use JPG, PNG or HEIC.'; return drawVisual(); }
  if (f.size > VS_MAX_MB * 1024 * 1024) { c.err = 'That photo is ' + (f.size / 1048576).toFixed(1) + ' MB. Use one under ' + VS_MAX_MB + ' MB.'; return drawVisual(); }
  if (vsUrl) URL.revokeObjectURL(vsUrl);
  vsUrl = URL.createObjectURL(f);
  c.id = null; c.photo = { url: vsUrl, name: f.name }; c.cat = 'all'; c.spots = VS_SPOTS.slice(); c.box = Object.assign({}, VS_SPOTS[0]); vsRun();
}
document.addEventListener('change', e => { if (e.target.matches('[data-vs-file]')) { vsTakeFile(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-vs-sample], [data-vs-cat], [data-vs-retry], [data-vs-spot], [data-vs-edit]'); if (!t || !sheetCtx || sheetCtx.kind !== 'visual') return;
  if (t.dataset.vsSample) { const p = BYID[t.dataset.vsSample]; sheetCtx.id = null; sheetCtx.photo = { url: p.imgs[1] || p.imgs[0], name: 'Sample photo' }; sheetCtx.cat = 'all'; sheetCtx.spots = VS_SPOTS.slice(); sheetCtx.box = Object.assign({}, VS_SPOTS[0]); vsRun(); }
  else if (t.dataset.vsSpot) { const s = sheetCtx.spots[+t.dataset.vsSpot]; sheetCtx.box = { x: s.x, y: s.y, w: s.w, h: s.h }; sheetCtx.cat = 'all'; vsRun(); }
  else if (t.hasAttribute('data-vs-edit')) { sheetCtx.edit = !sheetCtx.edit; drawVisual(); }
  else if (t.dataset.vsCat) { sheetCtx.cat = t.dataset.vsCat; drawVisual(); }
  else vsRun();
});
['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { const d = e.target.closest && e.target.closest('[data-vs-drop]'); if (d) { e.preventDefault(); d.classList.add('is-over'); } }));
['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => {
  const d = e.target.closest && e.target.closest('[data-vs-drop]'); if (!d) return; e.preventDefault(); d.classList.remove('is-over');
  if (ev === 'drop' && e.dataTransfer.files[0]) vsTakeFile(e.dataTransfer.files[0]);
}));
