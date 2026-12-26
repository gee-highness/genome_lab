// "Report a mistake" under every learning page (shared by Genome Lab and Geography Lab). It only writes an email
// in the learner's own mail app: nothing is sent or stored by the app.
(function () {
  const TO = 'g.solutions.squared@gmail.com';
  const el = (t, a, ...k) => { const e = document.createElement(t); for (const n in a) n === 'text' ? e.textContent = a[n] : n.startsWith('on') ? e[n] = a[n] : e.setAttribute(n, a[n]); e.append(...k); return e; };
  const SKIP = ['family', 'settings', 'about'];
  function pageName(pane) {
    const tab = document.querySelector('[data-tab="' + pane.dataset.pane + '"]'), area = tab ? tab.textContent.trim() : pane.dataset.pane;
    const head = [...pane.querySelectorAll('#lab-title, h2, h3')].find(h => h.offsetParent);
    return area + (head && head.textContent.trim() !== area ? ': ' + head.textContent.trim() : '');
  }
  function box(pane) {
    const text = el('textarea', { rows: '3', maxlength: '1000' }), msg = el('p', { class: 'hint', role: 'status' });
    const report = () => { const what = text.value.trim(); if (!what) { msg.textContent = 'Write what is wrong first.'; text.focus(); return null; }
      const app = document.title.split(/[:|]/)[0].trim(), page = pageName(pane);
      return { subject: app + ' mistake: ' + page, body: 'Page: ' + page + '\nApp: ' + app + '\nAddress: ' + location.href.split('?')[0] + '\n\nWhat is wrong:\n' + what + '\n' }; };
    const send = el('button', { type: 'button', class: 'report-send', text: 'Write the email', onclick: () => { const r = report(); if (!r) return; msg.textContent = 'Your email app should open. Press send there. No email app? Use “Copy the report” and send it to ' + TO + '.'; const a = el('a', { href: 'mailto:' + TO + '?subject=' + encodeURIComponent(r.subject) + '&body=' + encodeURIComponent(r.body) }); document.body.append(a); a.click(); a.remove(); } });
    const copy = el('button', { type: 'button', text: 'Copy the report', onclick: async () => { const r = report(); if (!r) return; const all = 'To: ' + TO + '\nSubject: ' + r.subject + '\n\n' + r.body; try { await navigator.clipboard.writeText(all); msg.textContent = 'Copied. Paste it into an email or a message.'; } catch (e) { text.value = all; text.select(); msg.textContent = 'Select the text above and copy it.'; } } });
    return el('details', { class: 'report' }, el('summary', { text: 'Report a mistake on this page' }), el('label', {}, el('span', { text: 'What is wrong?' }), el('br', {}), text),
      el('p', { class: 'hint', text: 'This opens an email from your own address. Do not add private details. Under 18? Ask an adult first.' }), el('div', { class: 'row' }, send, copy), msg);
  }
  const start = () => document.querySelectorAll('[data-pane]').forEach(p => { if (SKIP.includes(p.dataset.pane)) return; const r = p.querySelector('.report'); if (!r) p.append(box(p)); else if (r.parentNode !== p) p.append(r); }); // the catalogue moves page content: keep it last
  // some tabs are built after the page loads, so watch for them
  const watch = () => { start(); new MutationObserver(start).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', watch) : watch();
})();
