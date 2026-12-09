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
