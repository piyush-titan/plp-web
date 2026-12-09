/* Mia web PLP · section-breaker layout engine (pure, no dependencies).
   Decides where every section breaker (content module or eSpot) lands in the product grid, and at what size,
   for a given column count. Used by the PLP (grid.js) and by breakers.html (gallery + simulator).

   THE RULES (what developers implement, what merchandisers configure)
   1. Position is either a PRODUCT index (eSpots: "insert before product N", 0-based) or a VISUAL ROW
      (content modules: "start of grid row R", rhythm = after row 2, then every 4 product rows).
      Breakers never count as products, so ?page=N always holds the same products.
   2. Size is a tile footprint "WxH" (columns × rows of product tiles), set PER BREAKPOINT:
      { m: '2x1', t: '2x1', d: '2x2' }. 'row' = full-width banner (content height, not tile height).
   3. Clamp: width = min(W, columns). If that fills the row, the breaker is "solo" in its rows and gets an
      explicit height (H tile-rows), because no product beside it sets the row height. List view (1 column)
      turns every breaker into a full-width, 1-row block.
   4. Snap forward, never backwards, never reorder: if the breaker doesn't fit in what's left of the current
      row (or the cells it needs are taken), products keep flowing until it fits, then it goes in.
      Effect: it moves later by at most (columns − 1) products. No holes, no CSS `dense` packing.
   5. Spacing: at least `minGapRows` full product rows between two breakers, and never in rows before
      `minRow`. A breaker that would break these waits (snaps forward) like rule 4.
   6. Tail: a breaker is only placed if enough products follow it to fill the cells beside it plus one
      full row. Otherwise it is dropped (never strand a banner at the end, never leave a hole beside it).
   7. Same input → same output. Re-run on any column change (rotate, resize, filters panel open/closed). */
(function (root) {
  'use strict';
  const parse = s => {
    if (s === 'row') return { w: Infinity, h: 1, banner: true };
    const m = /^(\d+)x(\d+)$/.exec(String(s || '1x1')); return m ? { w: +m[1], h: +m[2], banner: false } : { w: 1, h: 1, banner: false };
  };
  const sizeOf = (b, key) => typeof b.size === 'object' && b.size ? (b.size[key] || b.size.d || b.size.t || b.size.m || '1x1') : (b.size || '1x1');

  /* n: number of products in the full result list · breakers: [{ id, anchor, size, minRow?, priority? }]
     cols: live column count · key: size breakpoint ('m' | 't' | 'd') · opts: { minGapRows, minRow, tailRows } */
  function planGrid(n, breakers, cols, key, opts) {
    opts = Object.assign({ minGapRows: 1, minRow: 0, tailRows: 1 }, opts || {});
    cols = Math.max(1, cols | 0);
    const queue = breakers.map((b, k) => {
      const req = sizeOf(b, key), s = parse(req);
      let w = cols === 1 ? 1 : Math.min(s.w, cols), h = cols === 1 || s.banner ? 1 : s.h;
      const notes = [];
      if (s.w !== Infinity && s.w > cols) notes.push('width ' + s.w + ' → ' + w + ' (only ' + cols + ' column' + (cols > 1 ? 's' : '') + ')');
      if (cols === 1 && (s.h > 1 || s.w > 1) && !s.banner) notes.push('list view → full width, 1 row');
      const atRow = b.row != null ? b.row : null;
      return { b, k, req, w, h, banner: s.banner, solo: w >= cols, atRow, anchor: atRow != null ? atRow * cols : Math.max(0, b.anchor | 0), minRow: b.minRow != null ? b.minRow : opts.minRow, notes };
    }).sort((a, z) => a.anchor - z.anchor || a.k - z.k);

    const occ = [], free = (r, c) => !(occ[r] && occ[r][c]);
    const take = (r, c, w, h) => { for (let y = r; y < r + h; y++) { occ[y] = occ[y] || []; for (let x = c; x < c + w; x++) occ[y][x] = true; } };
    const fits = (r, c, w, h) => { if (c + w > cols) return false; for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (!free(y, x)) return false; return true; };
    let r = 0, c = 0;
    const settle = () => { for (;;) { if (c >= cols) { r++; c = 0; } if (free(r, c)) return; c++; } };
    const items = [], dropped = []; let lastEnd = -Infinity;

    for (let i = 0; i <= n; i++) {
      for (;;) {
        settle();
        /* First breaker that is due (anchor reached / row reached). If it is due but can't go in yet, everything
           behind it waits too, so breakers keep their configured order. */
        const qi = queue.findIndex(q => q.atRow != null ? r >= q.atRow : q.anchor <= i);
        if (qi < 0) break;
        const q = queue[qi];
        /* Tail rule: free cells beside it in its rows + one full row must still have products to fill them */
        let beside = 0; for (let y = r; y < r + q.h; y++) for (let x = 0; x < cols; x++) if (free(y, x) && !(y === r && x < c)) beside++;
        const need = beside - q.w * q.h + opts.tailRows * cols;
        if (n - i < need) { queue.splice(qi, 1); dropped.push({ id: q.b.id, req: q.req, anchor: q.anchor, why: 'not enough products after it (' + (n - i) + ' left, needs ' + need + ')' }); continue; }
        const okRow = r >= q.minRow && r >= lastEnd + 1 + opts.minGapRows;
        if (okRow && fits(r, c, q.w, q.h)) {
          queue.splice(qi, 1); take(r, c, q.w, q.h); lastEnd = r + q.h - 1;
          if (q.atRow != null) { if (r > q.atRow) q.notes.push('moved down ' + (r - q.atRow) + ' row' + (r - q.atRow > 1 ? 's' : '') + ' (spacing)'); }
          else if (i > q.anchor) q.notes.push('snapped ' + (i - q.anchor) + ' product' + (i - q.anchor > 1 ? 's' : '') + ' later' + (q.solo ? ' to start a row' : ' to fit') + ' (spacing / free cells)');
          items.push({ type: 'b', id: q.b.id, b: q.b, at: i, anchor: q.anchor, row: r, col: c, w: q.w, h: q.h, solo: q.solo, banner: q.banner, req: q.req, notes: q.notes });
          c += q.w; continue;
        }
        break; /* wait: let products flow until it fits (rules 4/5) */
      }
      if (i === n) break;
      settle(); items.push({ type: 'p', i, row: r, col: c }); take(r, c, 1, 1); c++;
    }
    queue.forEach(q => dropped.push({ id: q.b.id, req: q.req, anchor: q.anchor, why: 'list ends before it can fit' }));
    settle();
    return { items, dropped, cols, rows: occ.length };
  }

  /* Row rhythm for content modules: grid rows firstRow, then after every `everyRows` product rows. */
  function rhythmRows(firstRow, everyRows, count) { const out = []; for (let k = 0; k < count; k++) out.push(firstRow + k * (everyRows + 1)); return out; }

  const api = { planGrid, rhythmRows, parseSize: parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : this);
