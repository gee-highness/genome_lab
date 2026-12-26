// Records ACTIVE time and lab use on this device (see docs/PARENT_MODE_PLAN.md), and adds "Check what you learned" under every lab.
// Active = page visible and the learner touched something in the last 60 s. Nothing leaves the device.
(function () {
  const F = window.GL_FAMILY, CP = window.GL_CHECKPOINTS, { h, button } = window.GLH, $ = id => document.getElementById(id);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  let act = get('gl-activity', { v: 1, days: {}, labs: {} }), last = Date.now() - 1e6, ctx = null, on = true;
  const seen = () => { last = Date.now(); };
  for (const ev of ['pointerdown', 'keydown', 'input', 'scroll', 'touchstart']) document.addEventListener(ev, seen, { passive: true, capture: true });
  // using anything inside a lab counts as trying it, at once
  for (const ev of ['click', 'input']) document.addEventListener(ev, e => { if (!on || !e.target.closest || !e.target.closest('#lab-body')) return; sync(); if (ctx && ctx.startsWith('lab:')) { if (ev === 'click') F.acted(act, ctx.slice(4)); put('gl-activity', act); } }, true);
  const current = () => { const p = document.querySelector('[data-pane]:not([hidden])'); if (!p) return null; const n = p.dataset.pane; if (n === 'labs') { if (document.body.dataset.view === 'home') return 'labs'; const s = $('lab-pick'); return s ? 'lab:' + s.value : 'labs'; } return n; };
  const sync = () => { const c = current(); if (c !== ctx) { ctx = c; if (c && c.startsWith('lab:')) F.opened(act, c.slice(4), Date.now()); } return c; };
  function tick() {
    if (!on) return; const c = sync(), now = Date.now();
    if (c && !document.hidden && now - last < 60000) F.track(act, c, 5, now);
    put('gl-activity', act);
  }
  setInterval(tick, 5000); document.addEventListener('visibilitychange', () => { if (document.hidden) put('gl-activity', act); });
  window.GL_TRACK = { read: () => act, pause: v => { on = !v; }, reset: () => { act = { v: 1, days: {}, labs: {} }; put('gl-activity', act); }, isOn: () => on };

  // ---- Check what you learned ----
  const cps = () => get('gl-checkpoints', {});
  function widget(id) {
    const qs = CP[id]; if (!qs) return null; const rec = cps()[id];
    const box = h('details', { class: 'card', id: 'cp-box' }, h('summary', { text: 'Check what you learned (2 questions)' + (rec && rec.attempts ? ', best ' + rec.best + ' of ' + rec.of : '') }));
    const draw = () => {
      const picked = [], area = h('div'); box.append(area);
      const shuffled = qs.map(([q, o]) => [q, o.map((t, i) => [t, i === 0]).sort(() => Math.random() - 0.5)]);
      shuffled.forEach(([q, opts], n) => { const fs = h('fieldset', {}, h('legend', { text: (n + 1) + '. ' + q })); opts.forEach(([t, ok]) => fs.append(h('label', { class: 'chk' }, h('input', { type: 'radio', name: 'cp' + n, onchange: () => { picked[n] = ok; } }), ' ' + t, h('br')))); area.append(fs); });
      const msg = h('p', { role: 'status', class: 'hint' });
      area.append(button('Check my answers', () => {
        if (picked.filter(x => x !== undefined).length < qs.length) { msg.textContent = 'Answer both questions first.'; return; }
        const best = picked.filter(Boolean).length, all = cps(), old = all[id] || { best: 0, of: qs.length, attempts: 0 };
        all[id] = { best: Math.max(old.best, best), of: qs.length, attempts: old.attempts + 1, last: F.dayKey(Date.now()) }; put('gl-checkpoints', all);
        msg.textContent = best === qs.length ? 'Both right. Well done!' : best + ' of ' + qs.length + ' right. Look at the lab again and have another go.'; box.querySelector('summary').textContent = 'Check what you learned (2 questions), best ' + all[id].best + ' of ' + all[id].of;
      }), msg);
    };
    box.addEventListener('toggle', () => { if (box.open && !box.querySelector('fieldset')) draw(); });
    return box;
  }
  const wrap = window.setupLabs;
  window.setupLabs = function () {
    wrap(); const pick = $('lab-pick'), body = $('lab-body'); if (!pick || !body) return;
    const add = () => setTimeout(() => { if (document.body.dataset.view === 'home') return; const old = $('cp-box'); if (old) old.remove(); const w = widget(pick.value); if (w) body.append(w); }, 120);
    pick.addEventListener('change', add); add();
    const open = window.openLab; window.openLab = id => { open(id); add(); };
  };
})();
