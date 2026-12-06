// Shared helpers for the teaching labs: DOM builders, charts, and the JSON gateway to the Rust models.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = { blue: '#0053d6', red: '#d4493f', green: '#1a9850', purple: '#8e44ad', orange: '#e08a00', teal: '#00838f', grey: '#666', light: '#9db7e8' };
  const $ = id => document.getElementById(id);

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }
  function svg(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
    for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }

  // A labelled form control. kind: number | text | select | check | area
  function field(id, label, kind, value, opts) {
    opts = opts || {};
    let c;
    if (kind === 'select') { c = h('select', { id }); for (const [v, t2] of opts.options) c.append(new Option(t2, v)); c.value = value; }
    else if (kind === 'check') { c = h('input', { id, type: 'checkbox' }); c.checked = !!value; }
    else if (kind === 'area') { c = h('textarea', { id, rows: opts.rows || 4, class: 'mono', spellcheck: 'false' }); c.value = value; }
    else { c = h('input', { id, type: kind === 'number' ? 'number' : 'text', value }); for (const k of ['min', 'max', 'step']) if (opts[k] != null) c.setAttribute(k, opts[k]); }
    if (opts.size) c.size = opts.size;
    return h('label', { class: opts.class || '' }, h('span', { text: label }), h('br'), c);
  }
  const val = id => { const e = $(id); return e.type === 'checkbox' ? e.checked : e.value; };
  const num = id => +$(id).value;
  const setv = (id, v) => { const e = $(id); if (e.type === 'checkbox') e.checked = !!v; else e.value = v; };

  async function api(op, params) {
    const raw = await invoke('api', { request: JSON.stringify(Object.assign({ op }, params || {})) });
    const r = JSON.parse(raw);
    if (r.error) throw new Error(r.error);
    return r.ok;
  }

  const fmt = (x, d) => (Math.abs(x) >= 1000 ? Math.round(x).toLocaleString('en') : (+x).toFixed(d == null ? 2 : d));
  const pct = (x, d) => (x * 100).toFixed(d == null ? 1 : d) + '%';
  const pstr = p => (p < 0.001 ? 'p < 0.001' : 'p = ' + p.toFixed(3));

  function canvas(id, w, hgt, label) { return h('canvas', { id, width: w || 700, height: hgt || 240, role: 'img', 'aria-label': label || '' }); }
  function prep(c) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.font = '12px sans-serif'; x.lineWidth = 1; x.setLineDash([]); return x; }

  // Line chart. series: [{name, color, ys, xs?, dash?, width?}]
  function lineChart(c, series, o) {
    o = o || {}; const x = prep(c), L = 48, R = 12, T = 12, B = 34, W = c.width - L - R, H = c.height - T - B;
    const all = series.flatMap(s => s.ys);
    let ymin = o.ymin != null ? o.ymin : Math.min(0, ...all), ymax = o.ymax != null ? o.ymax : Math.max(...all, 1e-9);
    if (ymax === ymin) ymax = ymin + 1;
    const xmax = o.xmax != null ? o.xmax : Math.max(...series.map(s => (s.xs ? s.xs[s.xs.length - 1] : s.ys.length - 1)), 1);
    const px = v => L + (v / xmax) * W, py = v => T + H - ((v - ymin) / (ymax - ymin)) * H;
    x.strokeStyle = '#999'; x.fillStyle = '#444'; x.strokeRect(L, T, W, H);
    for (let i = 0; i <= 4; i++) {
      const yv = ymin + (ymax - ymin) * i / 4; x.fillText(o.yfmt ? o.yfmt(yv) : fmt(yv, ymax - ymin < 5 ? 2 : 0), 4, py(yv) + 4);
      const xv = xmax * i / 4; x.fillText(fmt(xv, 0), px(xv) - 8, T + H + 14);
      x.strokeStyle = '#eee'; x.beginPath(); x.moveTo(L, py(yv)); x.lineTo(L + W, py(yv)); x.stroke();
    }
    if (o.xlabel) { x.fillStyle = '#444'; x.fillText(o.xlabel, L + W / 2 - 40, c.height - 4); }
    series.forEach(s => {
      x.strokeStyle = s.color; x.lineWidth = s.width || 1.5; x.setLineDash(s.dash || []); x.beginPath();
      s.ys.forEach((v, i) => { const X = px(s.xs ? s.xs[i] : i), Y = py(v); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke();
    });
    x.setLineDash([]); x.lineWidth = 1;
    const named = series.filter(s => s.name); named.forEach((s, i) => {
      const lx = L + 8, ly = T + 14 + i * 15; x.strokeStyle = s.color; x.lineWidth = 2; x.setLineDash(s.dash || []); x.beginPath(); x.moveTo(lx, ly - 4); x.lineTo(lx + 22, ly - 4); x.stroke(); x.setLineDash([]); x.lineWidth = 1; x.fillStyle = '#222'; x.fillText(s.name, lx + 28, ly);
    });
    if (o.label) c.setAttribute('aria-label', o.label);
  }

  // Grouped bars. cats: [labels]; series: [{name, color, values}]
  function bars(c, cats, series, o) {
    o = o || {}; const x = prep(c), L = 44, R = 10, T = 14, B = 44, W = c.width - L - R, H = c.height - T - B;
    const ymax = o.ymax || Math.max(...series.flatMap(s => s.values), 1e-9) * 1.1;
    x.strokeStyle = '#999'; x.fillStyle = '#444'; x.strokeRect(L, T, W, H);
    for (let i = 0; i <= 4; i++) { const v = ymax * i / 4, y = T + H - H * i / 4; x.fillText(o.yfmt ? o.yfmt(v) : fmt(v, ymax < 5 ? 2 : 0), 4, y + 4); }
    const gw = W / cats.length, bw = Math.min(46, gw / (series.length + 1));
    cats.forEach((cat, i) => {
      const x0 = L + i * gw + (gw - bw * series.length) / 2;
      series.forEach((s, j) => { const v = s.values[i], bh = (v / ymax) * H; x.fillStyle = s.color; x.fillRect(x0 + j * bw, T + H - bh, bw - 2, bh); });
      x.fillStyle = '#222'; const words = String(cat).split(' '); let ln = '', y = T + H + 14;
      for (const wd of words) { if (x.measureText(ln + wd).width > gw - 6 && ln) { x.fillText(ln, L + i * gw + 3, y); ln = ''; y += 13; } ln += wd + ' '; } x.fillText(ln, L + i * gw + 3, y);
    });
    series.filter(s => s.name).forEach((s, i) => { const lx = L + W - 150, ly = T + 14 + i * 15; x.fillStyle = s.color; x.fillRect(lx, ly - 9, 10, 10); x.fillStyle = '#222'; x.fillText(s.name, lx + 15, ly); });
    if (o.label) c.setAttribute('aria-label', o.label);
  }

  function table(head, rows, cls) {
    const t = h('table', { class: 't ' + (cls || '') });
    if (head) { const r = t.insertRow(); head.forEach(c => r.append(h('th', { text: c }))); }
    rows.forEach(row => { const r = t.insertRow(); row.forEach(c => { const td = r.insertCell(); if (c && c.nodeType) td.append(c); else td.textContent = c; }); });
    return t;
  }
  const note = (txt) => h('p', { class: 'note' }, h('small', { text: txt }));
  const out = () => h('div', { class: 'out', 'aria-live': 'polite' });
  const say = (box, txt) => box.append(h('div', { text: txt }));
  const fail = (box, e) => { box.replaceChildren(h('div', { class: 'err', text: String(e && e.message || e) })); };
  function button(label, fn, id) { return h('button', { id, onclick: fn, text: label }); }

  window.GLH = { h, svg, field, val, num, setv, api, fmt, pct, pstr, canvas, prep, lineChart, bars, table, note, out, say, fail, button, C, $ };
})();
