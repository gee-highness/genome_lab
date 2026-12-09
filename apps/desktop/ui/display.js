// Display modes: normal, classroom/projector (large text, high contrast), low-end (no 3D, no animation), kiosk (no Data tab, big buttons).
(function () {
  const KEY = 'gl-display', MODES = [['normal', 'Normal'], ['classroom', 'Classroom / projector'], ['lowend', 'Low-end device'], ['kiosk', 'Kiosk (shared screen)']];
  const css = document.createElement('style');
  css.textContent = `
body.d-classroom{font-size:22px;max-width:1100px}body.d-classroom button,body.d-classroom select,body.d-classroom input{min-height:52px;font-size:1.05rem}
body.d-classroom{--line:#000;background:#fff;color:#000}body.d-classroom .hint,body.d-classroom small{color:#222}
body.d-lowend *,body.d-kiosk *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
body.d-lowend #viewer{display:none}
body.d-kiosk{font-size:20px}body.d-kiosk button,body.d-kiosk select{min-height:56px}body.d-kiosk [data-tab=data],body.d-kiosk #lang-wrap{display:none}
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
    const lab = document.createElement('label'); lab.append('Display ', sel);
    const top = document.querySelector('.top'); if (top) top.append(lab);
    apply(m);
  };
})();

// Save any chart as a PNG (adds a small button after each canvas; skips the Mol* viewer).
(function () {
  const addBtn = c => {
    if (c.dataset.save || c.closest('#viewer') || !c.id) return; c.dataset.save = '1';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Save picture (PNG)'; b.className = 'savepng'; b.style.cssText = 'font-size:.8rem;min-height:32px;padding:2px 8px;background:transparent;color:inherit;border:1px solid var(--line)';
    b.onclick = () => { const w = document.createElement('canvas'); w.width = c.width; w.height = c.height; const x = w.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w.width, w.height); x.drawImage(c, 0, 0);
      w.toBlob(bl => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'genome-lab-' + c.id + '.png'; document.body.append(a); a.click(); a.remove(); }); };
    c.after(b);
  };
  const scan = () => document.querySelectorAll('canvas').forEach(addBtn);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('DOMContentLoaded', scan);
})();
