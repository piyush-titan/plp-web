/* Explorer: hosts site.html in an iframe at real device widths and drives it with postMessage. */
'use strict';
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DEV = { d: { w: 1440, h: 900, label: 'Desktop', bp: 'd' }, l: { w: 1280, h: 800, label: 'Laptop', bp: 'd' }, t: { w: 820, h: 1180, label: 'Tablet', bp: 't' }, m: { w: 390, h: 844, label: 'Mobile', bp: 'm' } };
  const ui = { device: 'd', tab: null, active: null, data: null, toggles: {} };
  const frame = $('#frame'), iframe = $('#site');
  const send = msg => iframe.contentWindow && iframe.contentWindow.postMessage(Object.assign({ to: 'mia-site' }, msg), '*');
  let tt;
  const note = m => { const t = $('#etoast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); };

  function readHash() { const h = new URLSearchParams(location.hash.slice(1)); return { tab: h.get('tab'), c: h.get('case'), device: h.get('device') }; }
  function writeHash() { const h = new URLSearchParams(); if (ui.tab) h.set('tab', ui.tab); if (ui.active) h.set('case', ui.active); h.set('device', ui.device); history.replaceState(null, '', '#' + h.toString()); }

  function layout() {
    const st = $('#stage'), d = DEV[ui.device], pad = d.bp === 'd' ? 0 : 24, W = st.clientWidth - 48 - pad, H = st.clientHeight - 44 - pad;
    const scale = Math.min(1, W / d.w, H / d.h), h = d.h;
    frame.className = 'frame ' + ui.device;
    frame.style.width = d.w + 'px'; frame.style.height = h + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    $('#scale').textContent = d.label + ' · ' + d.w + ' × ' + d.h + (scale < 1 ? ' · shown at ' + Math.round(scale * 100) + '%' : '');
  }
  function setDevice(k, silent) {
    ui.device = k;
    document.querySelectorAll('[data-device]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.device === k)));
    layout(); if (!silent) writeHash();
  }

  function renderTabs() {
    const D = ui.data;
    $('#tabs').innerHTML = D.tabs.map(t => {
      const n = D.cases.filter(c => c.tab === t.id).length;
      return '<button class="tab" role="tab" data-tab="' + t.id + '" aria-selected="' + (t.id === ui.tab) + '">' + esc(t.label) + '<span class="n">' + n + '</span></button>';
    }).join('');
  }
  function renderPicker() {
    const D = ui.data; if (!D) return;
    $('#pick-mod').innerHTML = D.tabs.map(t => '<option value="' + t.id + '"' + (t.id === ui.tab ? ' selected' : '') + '>' + esc(t.label) + ' (' + D.cases.filter(c => c.tab === t.id).length + ')</option>').join('');
    const list = D.cases.filter(c => c.tab === ui.tab);
    $('#pick-case').innerHTML = '<option value="">Choose a scenario…</option>' + list.map(c => '<option value="' + c.id + '"' + (c.id === ui.active ? ' selected' : '') + '>' + c.id + ' · ' + esc(c.t) + '</option>').join('');
  }
  function searchCases(q) {
    const r = $('#pick-res'); q = q.trim().toLowerCase(); if (!q) { r.hidden = true; return; }
    const D = ui.data, words = q.split(/\s+/), hits = D.cases.map(c => { const tl = (c.id + ' ' + c.t).toLowerCase(), all = (tl + ' ' + c.d + ' ' + (c.dev || '') + ' ' + D.tabs.find(t => t.id === c.tab).label).toLowerCase(); return { c, ok: words.every(w => all.indexOf(w) > -1), s: words.filter(w => tl.indexOf(w) > -1).length }; }).filter(x => x.ok).sort((a, b) => b.s - a.s).map(x => x.c).slice(0, 12);
    r.innerHTML = hits.length ? hits.map(c => '<li><button data-case="' + c.id + '" data-pick="1"><b>' + c.id + '</b> ' + esc(c.t) + '<small>' + esc(D.tabs.find(t => t.id === c.tab).label) + '</small></button></li>').join('') : '<li class="none">No scenario matches “' + esc(q) + '”</li>';
    r.hidden = false;
  }
  function renderPanel() {
    renderPicker();
    const D = ui.data, t = D.tabs.find(x => x.id === ui.tab), list = D.cases.filter(c => c.tab === ui.tab), i = D.tabs.indexOf(t);
    $('#p-ov').textContent = 'Module ' + (i + 1) + ' of ' + D.tabs.length;
    $('#p-title').textContent = t.label;
    $('#p-sum').textContent = 'Pick a case to load that exact state in the preview. Reset clears everything.';
    $('#rules').innerHTML = t.rules.map(r => '<li>' + esc(r) + '</li>').join('');
    $('#c-count').textContent = list.length + ' cases';
    $('#cases').innerHTML = list.map(c => '<li><button class="case' + (c.id === ui.active ? ' is-on' : '') + '" data-case="' + c.id + '" aria-pressed="' + (c.id === ui.active) + '"><span class="id">' + c.id + '</span><b>' + esc(c.t) + '</b>' +
      (c.device ? '<span class="dev-chip"><span class="ms">' + { d: 'desktop_windows', l: 'laptop', t: 'tablet', m: 'smartphone' }[c.device] + '</span>' + DEV[c.device].label + '</span>' : '<span></span>') +
      '<p>' + esc(c.d) + '</p>' + (c.dev ? '<p class="dev">' + esc(c.dev) + '</p>' : '') + '</button></li>').join('');
  }
  function renderToggles() {
    const D = ui.data;
    $('#toggles').innerHTML = D.toggleDefs.map(([k, l]) => '<button class="tog" data-tog="' + k + '" role="switch" aria-checked="' + !!ui.toggles[k] + '"><span>' + esc(l) + '</span><span class="sw' + (ui.toggles[k] ? ' on' : '') + '"></span></button>').join('');
  }
  function selectTab(id) { ui.tab = id; ui.active = null; renderTabs(); renderPanel(); writeHash(); $('.panel-in').scrollTop = 0; const b = document.querySelector('[data-tab="' + id + '"]'); b && b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  function runCase(id) {
    const c = ui.data.cases.find(x => x.id === id); if (!c) return;
    ui.active = id; ui.tab = c.tab; renderTabs(); renderPanel(); writeHash();
    const needs = c.device && DEV[c.device].bp !== DEV[ui.device].bp ? c.device : c.device === 'l' && ui.device !== 'l' ? 'l' : null;
    if (needs) { setDevice(needs); setTimeout(() => send({ type: 'run', id }), 380); note('Switched to ' + DEV[needs].label + ' for ' + id); }
    else send({ type: 'run', id });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.device) { setDevice(b.dataset.device); return; }
    if (b.dataset.tab) { selectTab(b.dataset.tab); return; }
    if (b.dataset.case) { if (b.dataset.pick) { $('#pick-q').value = ''; $('#pick-res').hidden = true; } runCase(b.dataset.case); return; }
    if (b.dataset.tog) { const k = b.dataset.tog; ui.toggles[k] = !ui.toggles[k]; renderToggles(); send({ type: 'toggle', key: k, val: ui.toggles[k] }); return; }
    if (b.id === 'reset') {
      ui.active = null; setDevice('d', true); ui.tab = ui.data ? ui.data.tabs[0].id : null;
      send({ type: 'reset' }); if (ui.data) { renderTabs(); renderPanel(); } writeHash(); $('.panel-in').scrollTop = 0; note('Everything reset'); return;
    }
    if (b.id === 'collapse') { const p = $('#panel'), off = p.classList.toggle('is-off'); b.setAttribute('aria-expanded', String(!off)); b.setAttribute('aria-label', off ? 'Show panel' : 'Hide panel'); setTimeout(layout, 280); return; }
    if (b.id === 'copy') { writeHash(); (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(() => note('Link copied'), () => note('Copy the address bar to share this state')); }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'pick-mod') selectTab(e.target.value);
    if (e.target.id === 'pick-case' && e.target.value) runCase(e.target.value);
  });
  document.addEventListener('input', e => { if (e.target.id === 'pick-q') searchCases(e.target.value); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.pk-search')) $('#pick-res').hidden = true; });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'pick-q' && e.key === 'Enter') { const f = $('#pick-res button'); if (f) f.click(); return; }
    if (e.target.id === 'pick-q' && e.key === 'Escape') { e.target.value = ''; $('#pick-res').hidden = true; return; }
    if (!ui.data || e.target.closest('input, select') || e.metaKey || e.ctrlKey) return;
    const list = ui.data.cases.filter(c => c.tab === ui.tab), i = list.findIndex(c => c.id === ui.active);
    if (e.key === 'j' || e.key === ']') runCase(list[Math.min(list.length - 1, i + 1)].id);
    if (e.key === 'k' || e.key === '[') runCase(list[Math.max(0, i - 1)].id);
  });
  addEventListener('message', e => {
    const m = e.data || {}; if (m.from !== 'mia-site') return;
    if (m.type === 'ready') {
      const first = !ui.data; ui.data = m; ui.toggles = m.toggles || {};
      renderToggles();
      if (first) {
        const h = readHash();
        ui.tab = h.tab && m.tabs.some(t => t.id === h.tab) ? h.tab : m.tabs[0].id;
        renderTabs(); renderPanel();
        if (h.c && m.cases.some(c => c.id === h.c)) runCase(h.c);
      }
    }
    if (m.type === 'state') { ui.toggles = m.toggles; if (ui.data) renderToggles(); }
  });
  iframe.addEventListener('load', () => send({ type: 'hello' }));
  addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(layout).observe($('#stage'));
  const h0 = readHash(); setDevice(DEV[h0.device] ? h0.device : 'd', true);
})();
