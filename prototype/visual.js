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

function vsMatches(src) {
  /* SAMPLE ranking: same category as the source product (or Earrings for an uploaded photo), closest price first. */
  const cat = src.cat || 'Earrings', ref = src.price || 30000;
  return ALL.filter(x => x.id !== src.id && x.cat === cat && x.kind === 'fine' && x.stock !== 'store')
    .sort((a, b) => Math.abs(a.price - ref) - Math.abs(b.price - ref)).slice(0, 12);
}
/* Entry points. o.product: from a tile · o.photo: { url, name } · neither: camera entry (upload state). */
function openVisual(o) {
  o = o || {};
  sheetCtx = { kind: 'visual', id: o.product ? o.product.id : null, photo: o.photo || null, phase: o.product || o.photo ? 'loading' : 'empty', err: null, cat: 'all', fail: !!o.fail, none: !!o.none };
  openOverlay(vsHTML(), { label: o.product ? 'Similar designs' : 'Search by photo', full: true, wide: true });
  if (sheetCtx.phase === 'loading' && !o.hold) vsRun();
}
function vsRun() {
  const c = sheetCtx; c.phase = 'loading'; c.err = null; drawVisual();
  later(() => {
    if (!sheetCtx || sheetCtx !== c) return;
    if (c.fail) { c.phase = 'failed'; return drawVisual(); }
    const src = c.id ? BYID[c.id] : { cat: 'Earrings', price: 30000 };
    c.results = c.none ? [] : vsMatches(src).map(x => x.id);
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
function vsSource(p) {
  const c = sheetCtx, img = c.photo ? c.photo.url : p.imgs[0], busy = c.phase === 'loading';
  const tag = c.phase === 'results' ? '<span class="vs-tag">' + ic('auto_awesome', 'xs') + (p ? p.cat : 'Earrings') + ' detected</span>' : '';
  return '<aside class="vs-src"><div class="vs-photo' + (busy ? ' is-busy' : '') + '"><img src="' + img + '" alt="' + (p ? esc(p.name) : 'Your photo') + '"><span class="vs-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + (busy ? '<span class="vs-scan" aria-hidden="true"></span>' : '') + tag + '</div>' +
    '<div class="vs-src-i"><p class="vs-src-k">' + (p ? 'This design' : 'Your photo') + '</p><p class="vs-src-n">' + (p ? esc(p.name) : esc(c.photo.name || 'Uploaded photo')) + '</p>' +
    '<label class="vs-change">' + vsFileInput() + ic('photo_camera', 'xs') + (p ? 'Search with a photo' : 'Change photo') + '</label>' +
    (c.err ? '<p class="vs-err" role="alert">' + ic('error', 'xs') + esc(c.err) + '</p>' : '') + '</div></aside>';
}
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
  c.id = null; c.photo = { url: vsUrl, name: f.name }; c.cat = 'all'; vsRun();
}
document.addEventListener('change', e => { if (e.target.matches('[data-vs-file]')) { vsTakeFile(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-vs-sample], [data-vs-cat], [data-vs-retry]'); if (!t || !sheetCtx || sheetCtx.kind !== 'visual') return;
  if (t.dataset.vsSample) { const p = BYID[t.dataset.vsSample]; sheetCtx.id = null; sheetCtx.photo = { url: p.imgs[1] || p.imgs[0], name: 'Sample photo' }; sheetCtx.cat = 'all'; vsRun(); }
  else if (t.dataset.vsCat) { sheetCtx.cat = t.dataset.vsCat; drawVisual(); }
  else vsRun();
});
['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { const d = e.target.closest && e.target.closest('[data-vs-drop]'); if (d) { e.preventDefault(); d.classList.add('is-over'); } }));
['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => {
  const d = e.target.closest && e.target.closest('[data-vs-drop]'); if (!d) return; e.preventDefault(); d.classList.remove('is-over');
  if (ev === 'drop' && e.dataTransfer.files[0]) vsTakeFile(e.dataTransfer.files[0]);
}));
