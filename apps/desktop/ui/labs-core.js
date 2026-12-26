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
    else { c = h('input', { id, type: kind === 'number' ? 'number' : 'text', value }); for (const k of ['min', 'max', 'step']) if (opts[k] != null) c.setAttribute(k, opts[k]); if (/seed$/.test(id)) { c.min = 0; c.max = 4294967295; } }
    if (opts.size) c.size = opts.size;
    return h('label', { class: opts.class || '' }, h('span', { text: label }), h('br'), c);
  }
  const val = id => { const e = $(id); return e.type === 'checkbox' ? e.checked : e.value; };
  const num = id => window.KIT.num(id);
  const setv = (id, v) => { const e = $(id); if (e.type === 'checkbox') e.checked = !!v; else e.value = v; };

  async function api(op, params) {
    const raw = await invoke('api', { request: JSON.stringify(Object.assign({ op }, params || {})) });
    const r = JSON.parse(raw);
    if (r.error) throw new Error(/^bad request/.test(r.error) ? 'One of the numbers above is not allowed. Use whole numbers of 0 or more, then try again.' : r.error[0].toUpperCase() + r.error.slice(1) + (/[.!?]$/.test(r.error) ? '' : '.'));
    return r.ok;
  }

  const fmt = (x, d) => (Math.abs(x) >= 1000 ? Math.round(x).toLocaleString('en') : (+x).toFixed(d == null ? 2 : d));
  const pct = (x, d) => (x * 100).toFixed(d == null ? 1 : d) + '%';
  const pstr = p => (p < 0.001 ? 'p < 0.001' : 'p = ' + p.toFixed(3));

  function canvas(id, w, hgt, label) { const c = h('canvas', { id, width: w || 700, height: hgt || 240, role: 'img', 'aria-label': label || '' }); window.KIT.fit(c); return c; }
  function prep(c) { const x = window.KIT.ctx(c); x.clearRect(0, 0, c.width, c.height); x.font = '12px sans-serif'; x.lineWidth = 1; x.setLineDash([]); return x; }

  const lineChart = (...a) => window.KIT.lineChart(...a), bars = (...a) => window.KIT.bars(...a);

  function table(head, rows, cls) {
    const t = h('table', { class: 't ' + (cls || '') });
    if (head) { const r = t.insertRow(); head.forEach(c => r.append(h('th', { text: c }))); }
    rows.forEach(row => { const r = t.insertRow(); row.forEach(c => { const td = r.insertCell(); if (c && c.nodeType) td.append(c); else td.textContent = c; }); });
    return t;
  }
  const note = (txt) => h('p', { class: 'note' }, h('small', { text: txt }));
  const out = () => h('div', { class: 'out', 'aria-live': 'polite' });
  const say = (box, txt) => { const d = h('div', { text: txt }); box.append(d); return d; };
  const fail = (box, e) => { box.replaceChildren(h('div', { class: 'err', text: String(e && e.message || e) })); };
  function button(label, fn, id) { return h('button', { id, onclick: fn, text: label }); }

  window.GLH = { h, svg, field, val, num, setv, api, fmt, pct, pstr, canvas, prep, lineChart, bars, table, note, out, say, fail, button, C, $ };
})();
