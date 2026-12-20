/* Subtle GSS LMS note. Links go out only when someone taps them; nothing is tracked in this app. Hidden inside an LMS (?scorm=1). */
(function () {
  const LAB = 'Genome Lab', TAG = 'genomelab', BASE = 'https://gss-lms.vercel.app/demo';
  if (new URLSearchParams(location.search).get('scorm') === '1') { window.GL_PROMO = { card() { return document.createComment(''); } }; return; }
  const url = role => BASE + '?src=' + TAG + '&role=' + role;
  const msg = LAB + ' is a good way to practise. Could our school try GSS LMS? There is a free 30-day trial and a demo anyone can open: ' + url('admin');
  const wa = 'https://wa.me/?text=' + encodeURIComponent(msg);
  const a = (href, text) => { const e = document.createElement('a'); e.href = href; e.textContent = text; e.target = '_blank'; e.rel = 'noopener noreferrer'; return e; };
  function card(view) {
    const d = document.createElement('div'); d.className = 'card'; d.style.marginTop = '1rem';
    const h = document.createElement('h4'); h.textContent = 'Like ' + LAB + '? Tell your school about GSS LMS'; d.append(h);
    const p = document.createElement('p'); p.textContent = view === 'parent'
      ? 'GSS LMS is a learning platform for schools: marks, assignments and a guardian view in one place. A school can try it free for 30 days.'
      : 'GSS LMS is the learning platform ' + LAB + ' is made for. A school can try it free for 30 days, and you can look at a demo yourself.';
    d.append(p);
    const row = document.createElement('p');
    row.append(a(url(view === 'parent' ? 'guardian' : 'learner'), 'Try the GSS LMS demo'), ' · ', a(wa, 'Recommend us to your school on WhatsApp'), ' · ');
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Copy a message for your school';
    const s = document.createElement('span'); s.setAttribute('role', 'status'); s.className = 'hint';
    b.onclick = async () => { try { await navigator.clipboard.writeText(msg); s.textContent = ' Copied.'; } catch (e) { s.textContent = ' Copy this: ' + msg; } };
    row.append(b, s); d.append(row); return d;
  }
  window.GL_PROMO = { card, url };
  const f = document.createElement('footer'); f.className = 'hint'; f.style.textAlign = 'center'; f.style.margin = '1rem 0';
  f.append('Made by the GSS LMS team · ', a(url('learner'), 'Try GSS LMS'), ' · ', a(wa, 'Recommend us to your school'));
  const go = () => document.body.append(f);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
})();
