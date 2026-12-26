// Display modes: normal, classroom/projector (large text, high contrast), low-end (no 3D, no animation), kiosk (no Data tab, big buttons).
(function () {
  const KEY = 'gl-display', MODES = [['normal', 'Normal'], ['classroom', 'Classroom / projector'], ['lowend', 'Low-end device'], ['kiosk', 'Kiosk (shared screen)']];
  const css = document.createElement('style');
  css.textContent = `
body.d-classroom main{font-size:22px;max-width:1200px}body.d-classroom button,body.d-classroom select,body.d-classroom input{min-height:52px;font-size:1.05rem}
body.d-classroom{color-scheme:light;--bg:#fff;--surface:#fff;--ink:#000;--muted:#222;--line:#444;--edge:#000;--accent:#0b3f94;--on:#fff;--soft:#dbe7fb;--plate:#fff;--good-bg:#d9f2df;--good:#0b4a20;--bad-bg:#fbe0dc;--bad:#7d1a10}
body.d-lowend *,body.d-kiosk *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
body.d-lowend #viewer{display:none}
body.d-kiosk main{font-size:20px}body.d-kiosk button,body.d-kiosk select{min-height:56px}body.d-kiosk [data-tab=data],body.d-kiosk #lang-wrap{display:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
  document.head.append(css);
  const apply = m => {
    document.body.classList.remove('d-classroom', 'd-lowend', 'd-kiosk'); if (m !== 'normal') document.body.classList.add('d-' + m);
    window.GL_LOW = m === 'lowend';
    try { localStorage.setItem(KEY, m); } catch (e) { }
  };
  window.setupDisplay = () => {
    let m = 'normal'; try { m = localStorage.getItem(KEY) || 'normal'; } catch (e) { }
    if (!MODES.some(x => x[0] === m)) m = 'normal';
    const sel = document.createElement('select'); sel.id = 'display-mode'; sel.setAttribute('aria-label', 'Display mode');
    for (const [v, t] of MODES) sel.append(new Option(t, v)); sel.value = m; sel.onchange = () => apply(sel.value);
    const lab = document.createElement('label'); lab.append('Display', document.createElement('br'), sel);
    const top = document.querySelector('.top'); if (top) top.append(lab);
    apply(m);
  };
})();

// Save any chart as a PNG (adds a small button after each canvas; skips the Mol* viewer).
(function () {
  const addBtn = c => {
    if (c.dataset.save || c.closest('#viewer') || !c.id) return; c.dataset.save = '1';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Save picture (PNG)'; b.className = 'savepng'; 
    b.onclick = () => { const w = document.createElement('canvas'); [w.width, w.height] = KIT.native(c); const x = w.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w.width, w.height); x.drawImage(c, 0, 0);
      w.toBlob(bl => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'genome-lab-' + c.id + '.png'; document.body.append(a); a.click(); a.remove(); }); };
    c.after(b);
  };
  const scan = () => document.querySelectorAll('canvas').forEach(addBtn);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('DOMContentLoaded', scan);
})();
