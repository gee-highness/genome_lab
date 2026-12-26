// GSS Labs kit: shared by Genome Lab and Geography Lab (keep both copies identical). See docs/DESIGN.md.
// 1. charts that stay readable on phones and sharp on dense screens  2. number fields that cannot send nonsense to a model
// 3. navigation, lab catalogue and the progress strip. Per-app data comes from window.KIT_CFG.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e[k] = v; else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat().filter(k => k != null && k !== false)); return e; };
  const store = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

  // ---------- charts ----------
  // c.width / c.height keep meaning "drawing units"; the real pixel buffer is scaled for the screen behind them.
  const P = HTMLCanvasElement.prototype, WD = Object.getOwnPropertyDescriptor(P, 'width'), HD = Object.getOwnPropertyDescriptor(P, 'height'), FD = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  const room = c => { const m = document.querySelector('main'); return (c.isConnected && c.parentElement.clientWidth) || (m && m.clientWidth - 32) || innerWidth - 32; };
  function fit(c) {
    if (c._kit) return c._kit; const x = c.getContext('2d'), k = c._kit = { W0: WD.get.call(c), W: WD.get.call(c), H: HD.get.call(c), flow: false, font: '10px sans-serif' };
    k.size = () => { const r = Math.min(3, Math.max(1, window.devicePixelRatio || 1)); WD.set.call(c, Math.round(k.W * r)); HD.set.call(c, Math.round(k.H * r)); x.setTransform(r, 0, 0, r, 0, 0); c.style.width = '100%'; c.style.maxWidth = k.W0 + 'px'; };
    Object.defineProperty(c, 'width', { configurable: true, get: () => k.W, set: v => { k.W = k.W0 = +v; k.size(); } });
    Object.defineProperty(c, 'height', { configurable: true, get: () => k.H, set: v => { k.H = +v; k.size(); } });
    // drawings with fixed geometry (maps, scenes) shrink to fit, so their labels are drawn larger to compensate
    Object.defineProperty(x, 'font', { configurable: true, get: () => k.font, set: v => { k.font = v; const f = k.flow ? 1 : Math.min(1.7, Math.max(1, k.W / Math.min(k.W, room(c)))); FD.set.call(x, String(v).replace(/([\d.]+)px/, (_, n) => (n * f).toFixed(1) + 'px').replace('sans-serif', 'Atkinson,sans-serif')); } });
    // stays hidden until something is drawn, so a lab never shows an empty plate
    c.classList.add('wait'); for (const n of ['clearRect', 'fillRect', 'stroke', 'fill']) { const f = x[n]; x[n] = function () { c.classList.remove('wait'); for (const m of ['clearRect', 'fillRect', 'stroke', 'fill']) delete x[m]; return f.apply(x, arguments); }; }
    keepIn(c, k, x); k.size(); return k;
  }
  // context for a chart that lays itself out from c.width: use the room there is instead of shrinking
  function ctx(c) { const k = fit(c), w = Math.round(Math.max(280, Math.min(k.W0, room(c)))); k.flow = true; if (w !== k.W) { k.W = w; k.size(); } return c.getContext('2d'); }

  // Text is moved (or split over two lines) so it never runs off the drawing.
  function keepIn(c, k, x) {
    const F = CanvasRenderingContext2D.prototype.fillText;
    x.fillText = function (t, X, Y, mw) {
      t = String(t); const m = x.getTransform(); if (mw || Math.abs(m.b) > 1e-6) return F.call(x, t, X, Y); const w = x.measureText(t).width, max = k.W - 8;
      if (w > max * 1.05 && t.includes(' ')) { const mid = t.length / 2, cut = [...t.matchAll(/ /g)].map(q => q.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0], h = parseFloat(FD.get.call(x)) * 1.2 || 14; x.fillText(t.slice(0, cut), X, Y); x.fillText(t.slice(cut + 1), X, Y + h); return; }
      const al = x.textAlign, off = al === 'center' ? w / 2 : al === 'right' || al === 'end' ? w : 0; let left = X - off; left = Math.max(2, Math.min(left, k.W - 2 - w)); return F.call(x, t, left + off, Y);
    };
  }
  const fmt = (v, d) => Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en') : (+v).toFixed(d == null ? 2 : d);
  // round tick values (0, 20, 40 ...) inside lo..hi
  function nice(lo, hi, n) { const raw = (hi - lo) / n || 1, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, st = (f < 1.5 ? 1 : f < 2.25 ? 2 : f < 3.5 ? 2.5 : f < 7.5 ? 5 : 10) * p, out = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + st * 1e-6; v += st) out.push(Math.abs(v) < st * 1e-6 ? 0 : v); out.dp = Math.max(0, -Math.floor(Math.log10(st) + 1e-9) + (Math.abs(st / p - 2.5) < .01 && p <= 1 ? 1 : 0)); return out; }
  // tick labels centred on their marks; one that would touch its neighbour is left out
  function ticks(x, list, y) { const al = x.textAlign; x.textAlign = 'center'; let end = -1e9; const W = x.canvas._kit ? x.canvas._kit.W : x.canvas.width; for (const [t, X] of list) { const w = x.measureText(t).width, l = Math.max(2, Math.min(X - w / 2, W - 2 - w)); if (l < end + 6) continue; x.fillText(t, X, y); end = l + w; } x.textAlign = al; }
  function start(c) { const x = ctx(c); x.clearRect(0, 0, c.width, c.height); x.font = '12px sans-serif'; x.lineWidth = 1; x.setLineDash([]); x.textAlign = 'left'; return x; }
  // legend sits above the plot, wrapping as needed, so it never covers data; returns the height used
  function legend(c, x, named, mark) { let X = 6, Y = 14; for (const s of named) { const w = x.measureText(s.name).width + mark + 18; if (X > 6 && X + w > c.width) { X = 6; Y += 17; }
    if (mark > 12) { x.strokeStyle = s.color; x.lineWidth = 2; x.setLineDash(s.dash || []); x.beginPath(); x.moveTo(X, Y - 4); x.lineTo(X + mark, Y - 4); x.stroke(); x.setLineDash([]); x.lineWidth = 1; } else { x.fillStyle = s.color; x.fillRect(X, Y - 9, mark, 10); }
    x.fillStyle = '#222'; x.fillText(s.name, X + mark + 6, Y); X += w; } return named.length ? Y + 10 : 10; }
  function yAxis(c, x, lo, hi, T, H, yfmt) { const t = nice(lo, hi, H < 130 ? 3 : 4), lab = t.map(v => yfmt ? String(yfmt(v)) : fmt(v, t.dp)), L = Math.ceil(Math.max(...lab.map(s => x.measureText(s).width))) + 12, R = 12, W = c.width - L - R, py = v => T + H - (v - lo) / (hi - lo) * H;
    t.forEach((v, i) => { x.strokeStyle = v === 0 && lo < 0 ? '#777' : '#e6e6e6'; x.beginPath(); x.moveTo(L, py(v)); x.lineTo(L + W, py(v)); x.stroke(); x.fillStyle = '#444'; x.textAlign = 'right'; if (!i || lab[i] !== lab[i - 1]) x.fillText(lab[i], L - 6, py(v) + 4); }); x.textAlign = 'left'; return { L, W, py }; }
  // series: [{name, color, ys, xs?, dash?, width?}]
  function lineChart(c, series, o) {
    o = o || {}; const x = start(c), all = series.flatMap(s => s.ys); let lo = o.ymin != null ? o.ymin : Math.min(0, ...all), hi = o.ymax != null ? o.ymax : Math.max(...all, 1e-9); if (hi === lo) hi = lo + 1;
    const T = legend(c, x, series.filter(s => s.name), 22), B = o.xlabel ? 38 : 24, H = c.height - T - B, { L, W, py } = yAxis(c, x, lo, hi, T, H, o.yfmt);
    const xmax = o.xmax != null ? o.xmax : Math.max(...series.map(s => (s.xs ? s.xs[s.xs.length - 1] : s.ys.length - 1)), 1), px = v => L + v / xmax * W;
    x.strokeStyle = '#999'; x.strokeRect(L, T, W, H); x.fillStyle = '#444'; const xt = nice(0, xmax, W < 360 ? 4 : 6); ticks(x, xt.map(v => [o.xfmt ? String(o.xfmt(v)) : fmt(v, xt.dp), px(v)]), T + H + 15);
    if (o.xlabel) { x.textAlign = 'center'; x.fillText(o.xlabel, L + W / 2, c.height - 6); x.textAlign = 'left'; }
    x.save(); x.beginPath(); x.rect(L, T - 1, W + 1, H + 2); x.clip();
    series.forEach(s => { x.strokeStyle = s.color; x.lineWidth = s.width || 1.5; x.setLineDash(s.dash || []); x.beginPath(); s.ys.forEach((v, i) => { const X = px(s.xs ? s.xs[i] : i), Y = py(v); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); });
    x.restore(); x.setLineDash([]); x.lineWidth = 1; if (o.label) c.setAttribute('aria-label', o.label);
  }
  function bars(c, cats, series, o) {
    o = o || {}; const x = start(c), vs = series.flatMap(s => s.values), lo = o.ymin != null ? o.ymin : Math.min(0, ...vs) * 1.1, hi = o.ymax || Math.max(...vs, 1e-9) * 1.1, names = cats.map(String);
    const T = legend(c, x, series.filter(s => s.name), 10), room0 = (c.width - 60) / cats.length, word = Math.max(...names.flatMap(n => n.split(' ')).map(w => x.measureText(w).width)), numeric = names.every(n => n !== '' && isFinite(n)), tilt = !numeric && word > room0 - 4;
    const wrap = (n, w) => { const out = []; let ln = ''; for (const wd of n.split(' ')) { if (ln && x.measureText(ln + ' ' + wd).width > w) { out.push(ln); ln = wd; } else ln = ln ? ln + ' ' + wd : wd; } out.push(ln); return out; };
    const B = numeric ? 24 : tilt ? Math.min(c.height * .5, Math.max(...names.map(n => x.measureText(n).width)) + 14) : 10 + 13 * Math.max(...names.map(n => wrap(n, room0 - 4).length));
    const H = c.height - T - B, { L, W, py } = yAxis(c, x, lo, hi, T, H, o.yfmt); x.strokeStyle = '#999'; x.strokeRect(L, T, W, H);
    const gw = W / cats.length, bw = Math.min(46, gw / (series.length + (gw < 12 ? .3 : 1))), y0 = py(0);
    cats.forEach((_, i) => series.forEach((s, j) => { const v = s.values[i], X = L + i * gw + (gw - bw * series.length) / 2; x.fillStyle = s.color; x.fillRect(X + j * bw, Math.min(y0, py(v)), Math.max(1, bw - (bw > 8 ? 2 : 1)), Math.abs(py(v) - y0)); }));
    x.fillStyle = '#222'; const mid = i => L + (i + .5) * gw;
    if (numeric) ticks(x, names.map((n, i) => [n, mid(i)]), T + H + 15);
    else names.forEach((n, i) => { if (tilt) { x.save(); x.translate(mid(i) + 4, T + H + 6); x.rotate(-Math.PI / 2); x.textAlign = 'right'; x.fillText(n, 0, 0); x.restore(); } else { x.textAlign = 'center'; wrap(n, gw - 4).forEach((l, k) => x.fillText(l, mid(i), T + H + 15 + k * 13)); } });
    x.textAlign = 'left'; if (o.label) c.setAttribute('aria-label', o.label);
  }

  // ---------- numbers ----------
  // An empty or out-of-range number is replaced by the nearest allowed one, and the field says so.
  function num(id) {
    const e = typeof id === 'string' ? $(id) : id; if (e.type !== 'number') return +e.value;
    const lo = e.min === '' ? -Infinity : +e.min, hi = e.max === '' ? Infinity : +e.max, whole = !e.step || (+e.step === 1), d = e.defaultValue === '' ? (isFinite(lo) ? lo : 0) : +e.defaultValue;
    let v = e.value === '' || !isFinite(+e.value) ? d : +e.value, why = e.value === '' ? 'Empty' : ''; const raw = v;
    v = Math.min(hi, Math.max(lo, v)); if (whole && Number.isInteger(d)) v = Math.round(v);
    if (v !== raw) why = isFinite(lo) && isFinite(hi) ? 'Allowed: ' + lo + ' to ' + hi : isFinite(lo) && raw < lo ? 'Lowest allowed: ' + lo : isFinite(hi) && raw > hi ? 'Highest allowed: ' + hi : 'Whole numbers only';
    let f = e.nextElementSibling; if (f && !f.classList.contains('fix')) f = null;
    if (why) { if (!f) { f = el('span', { class: 'fix', role: 'status' }); e.after(f); } f.textContent = why + '. Using ' + v + '.'; e.setAttribute('aria-invalid', 'true'); } else { if (f) f.remove(); e.removeAttribute('aria-invalid'); }
    return v;
  }

  // ---------- progress strip ----------
  const HBB = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAAC', PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const tried = () => { const C = window.KIT_CFG, a = store(C.key + '-activity') || {}, c = store(C.key + '-checkpoints') || {}; return new Set([...Object.keys(a.labs || {}), ...Object.keys(c)]); };
  let shown = null;
  function strip(n, total, tip) {
    const C = window.KIT_CFG, dna = C.strip === 'dna', fresh = shown != null && n > shown; shown = n;
    const segs = Array.from({ length: total }, (_, i) => { const on = i < n; if (!dna) return el('i', { class: on ? 'on' + (fresh && i === n - 1 ? ' new' : '') : '' }); const b = HBB[i % HBB.length]; return el('i', { class: on ? 'on' : '' }, el('span', { class: 'n' + b, text: b }), on ? el('span', { class: 'n' + PAIR[b] + (fresh && i === n - 1 ? ' new' : ''), text: PAIR[b] }) : el('span', { class: 'gap' })); });
    return el('figure', { class: 'strip ' + C.strip }, el('div', { class: 'segs', role: 'img', 'aria-label': n + ' of ' + total + ' labs tried' }, segs), dna ? null : el('div', { class: 'ends', 'aria-hidden': 'true' }, el('span', { text: '0' }), el('span', { text: total + ' labs' })), el('figcaption', {}, el('b', { text: n + ' of ' + total }), ' labs tried. ', n || !tip ? '' : tip));
  }

  // ---------- shell ----------
  const closeMenus = keep => { for (const d of document.querySelectorAll('.bar details[open]')) if (d !== keep) d.open = false; };
  function nav() {
    const C = window.KIT_CFG, tabs = $('tabs'), t2 = $('tabs2'), more = $('more'), get = n => document.querySelector('[role=tab][data-tab=' + n + ']');
    C.nav.forEach(n => { const b = get(n); if (b) tabs.append(b); });
    if (t2) { [...tabs.children].filter(b => !C.nav.includes(b.dataset.tab)).forEach(b => t2.append(b));
      const sync = () => { const left = [...t2.children].filter(b => getComputedStyle(b).display !== 'none' && !b.hidden).length; more.hidden = !left && !!document.body.className; }; new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] }); }
    for (const list of [tabs, t2].filter(Boolean)) list.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; const bs = [...list.children].filter(b => b.offsetParent), i = bs.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); bs[(i + d + bs.length) % bs.length].focus(); });
    document.addEventListener('click', e => { const d = e.target.closest('.bar details'); closeMenus(e.target.closest('#tabs2 button') ? null : d); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const d = document.querySelector('.bar details[open]'); if (d) { d.open = false; d.querySelector('summary').focus(); } } });
    document.body.classList.add('has-nav'); document.querySelectorAll('canvas[id]').forEach(c => { if (!c.closest('#viewer') && !c._kit) fit(c); });
  }

  const labs = () => [...$('lab-pick').options].map(o => { const [t, ...r] = o.textContent.split(': '), s = r.join(': '); return { id: o.value, full: o.textContent, title: t, sub: s && s[0].toUpperCase() + s.slice(1), hidden: o.disabled }; });
  const LEAD = /^(run|check|test|cross\b(?! pred)|breed|build|draw|align|analyse|compare|cut|replicate|show\b(?! (the )?answer)|transcribe|predict|find|fetch|start\b(?! again)|ask|open|search|download the)\b/i;
  function rank(root) { for (const b of root.querySelectorAll('button:not([data-rk])')) { b.dataset.rk = '1'; const box = b.closest('.labsec,#cp-box,#lab-body') || root; if (LEAD.test(b.textContent) && !b.classList.contains('opt') && ![...box.querySelectorAll('button.primary')].some(p => (p.closest('.labsec,#cp-box,#lab-body') || root) === box)) b.classList.add('primary'); } }

  function catalogue() {
    const C = window.KIT_CFG, pane = $('pane-labs'), pick = $('lab-pick'), body = $('lab-body'), syl = $('lab-syl').closest('p'), solo = !!C.solo;
    const home = el('div', { id: 'lab-home' }), view = el('div', { id: 'lab-view', hidden: true }), title = el('h2', { id: 'lab-title', tabindex: '-1' }), side = el('aside', { id: 'lab-side', 'aria-label': 'More labs on this topic' });
    const extra = [...pane.children].filter(e => ![body, syl].includes(e) && !e.contains(pick) && e.tagName !== 'H2');
    const band = $('lab-band'); pane.replaceChildren(home, view); const pl = pick.closest('label'); pl.firstElementChild.className = 'sr-only'; const br = pl.querySelector('br'); if (br) br.remove();
    view.append(el('div', { class: 'lab-tools' }, solo ? null : el('button', { class: 'back ic', text: 'All labs', onclick: () => go(null) }), pl), title, el('div', { class: 'lab-cols' }, el('div', {}, ...extra, body, el('div', { class: 'lab-foot' }, syl)), side));
    const find = el('input', { type: 'search', id: 'lab-find', placeholder: C.find, oninput: () => list() }), box = el('div', { 'aria-live': 'polite' }), top = el('div');
    if (!solo) home.append(el('h2', { text: 'Labs' }), top, el('div', { class: 'home-top' }, el('label', { class: 'find' }, el('span', { text: 'Find a lab' }), el('br'), find), band ? band.closest('label') : null), box);
    if (band) { const bl = band.closest('label'); bl.replaceChildren(el('span', { text: 'Level' }), el('br'), band); } if (band) band.addEventListener('change', () => list());
    const row = (l, done, cps) => { const c = cps[l.id]; return el('li', {}, el('button', { onclick: () => window.openLab(l.id) }, el('b', { text: l.title }), c && c.attempts ? el('span', { class: 'st', text: c.best + ' of ' + c.of + ' right' }) : done.has(l.id) ? el('span', { class: 'st', text: 'Tried' }) : (C.needs || {})[l.id] ? el('span', { class: 'st need', text: C.needs[l.id] }) : null, l.sub ? el('span', { class: 'sub', text: l.sub }) : null)); };
    function list() {
      if (solo) return; const done = tried(), cps = store(C.key + '-checkpoints') || {}, q = find.value.trim().toLowerCase(), all = labs(), on = all.filter(l => !l.hidden), last = store('kit-last-' + C.key), l0 = on.find(l => l.id === last);
      top.replaceChildren(strip(all.filter(l => done.has(l.id)).length, all.length, C.start), l0 ? el('p', {}, el('button', { class: 'primary', text: 'Continue: ' + l0.title, onclick: () => window.openLab(l0.id) })) : '');
      const listed = new Set(C.topics.flatMap(t => t[2])), groups = C.topics.map(([k, n, ids]) => [k, n, ids.map(i => on.find(l => l.id === i)).filter(Boolean)]); const rest = on.filter(l => !listed.has(l.id)); if (rest.length) groups[groups.length - 1][2].push(...rest);
      const out = groups.map(([k, n, ls]) => [k, n, ls.filter(l => !q || (l.full + ' ' + n).toLowerCase().includes(q))]).filter(g => g[2].length);
      box.replaceChildren(...(out.length ? out.map(([k, n, ls]) => el('section', { class: 'topic' }, el('h3', {}, el('span', { class: 'key k-' + k, 'aria-hidden': 'true' }), n), el('ul', { class: 'lablist' }, ls.map(l => row(l, done, cps))))) : [el('p', {}, 'No lab matches “' + find.value.trim() + '”. '), el('button', { text: 'Show all labs', onclick: () => { find.value = ''; list(); find.focus(); } })]));
    }
    function see(id, focus) {
      document.body.dataset.view = id ? 'lab' : 'home'; home.hidden = !!id || solo; view.hidden = !id && !solo;
      if (!id) { list(); return; }
      const all = labs(), l = all.find(x => x.id === id); if (!l) return; title.textContent = l.full; try { localStorage.setItem('kit-last-' + C.key, JSON.stringify(id)); } catch (e) { }
      const t = C.topics.find(t => t[2].includes(id)) || C.topics[C.topics.length - 1];
      side.hidden = solo; side.replaceChildren(el('h3', { text: t[1] }), el('ul', {}, t[2].map(i => all.find(x => x.id === i)).filter(x => x && !x.hidden).map(x => el('li', {}, el('button', { text: x.title, 'aria-current': x.id === id ? 'true' : null, onclick: () => window.openLab(x.id) })))));
      if (focus) { scrollTo(0, 0); title.focus({ preventScroll: true }); }
    }
    const push = id => { if (solo || (history.state || {}).lab === id) return; try { history.pushState({ lab: id }, ''); } catch (e) { } };
    const go = id => { push(id); see(id, true); if (!id) { scrollTo(0, 0); find.focus({ preventScroll: true }); } };
    const open = window.openLab; window.openLab = id => { see(id, false); open(id); push(id); see(pick.value, true); };
    pick.addEventListener('change', () => { push(pick.value); see(pick.value, false); });
    window.addEventListener('popstate', e => { const id = (e.state || {}).lab; if (id && !pane.hidden) { see(id); open(id); see(id, true); } else see(null); });
    const tab = document.querySelector('[data-tab=labs]'); let was = false; if (tab) { tab.addEventListener('pointerdown', () => { was = !pane.hidden; }); tab.addEventListener('keydown', () => { was = !pane.hidden; }); tab.addEventListener('click', () => { if (was && document.body.dataset.view === 'lab') go(null); else if (document.body.dataset.view !== 'lab') list(); was = false; }); }
    let due = 0; new MutationObserver(() => { if (!due) due = requestAnimationFrame(() => { due = 0; rank(body); }); }).observe(body, { childList: true, subtree: true });
    if (solo) see(pick.value); else see(null);
    KIT.home = () => go(null);
  }
  const KIT = window.KIT = { lineChart, bars, ticks, el, fit, ctx, num, strip, tried, nav, catalogue, native: c => [WD.get.call(c), HD.get.call(c)] };
})();
