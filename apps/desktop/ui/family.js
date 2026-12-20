// Family tab: "My progress" (learner) and "Parent view". Everything is computed on this device from local data, or from a report file
// the learner/parent chose to export and send. No accounts, no server. See docs/PARENT_MODE_PLAN.md.
(function () {
  const F = window.GL_FAMILY, { h, svg, canvas, bars, table, note, button, C } = window.GLH, $ = id => document.getElementById(id);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const dl = (name, text, type) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove(); };
  const me = () => Object.assign({ name: '', goal: 60, pin: null }, get('gl-family-me', {}));
  const hash = async (pin, salt) => { const t = salt + ':' + pin; if (window.GL_PACKS) { const d = await GL_PACKS.sha256(t); if (d) return d; } let x = 5381; for (const c of t) x = ((x * 33) ^ c.charCodeAt(0)) >>> 0; return 'x' + x; };
  const style = h('style', { text: '.fam-banner{border-left:6px solid var(--accent);padding:10px 14px;border-radius:6px;background:#8881;margin:10px 0}.fam-banner.on{border-color:#1a9850}.fam-banner.quiet{border-color:#e08a00}.fam-banner.none{border-color:#888}.fam-stats{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}.fam-stats .card{flex:1 1 150px;margin:0}.fam-big{font-size:1.8em;font-weight:700;line-height:1.1}.fam-dots{display:flex;gap:6px;margin:6px 0}.fam-dot{width:34px;text-align:center;font-size:.8em}.fam-dot b{display:block;height:34px;line-height:34px;border-radius:50%;border:2px solid #8886}.fam-dot.on b{background:#1a9850;color:#fff;border-color:#1a9850}.fam-badge{display:inline-block;border:1px solid #8886;border-radius:14px;padding:2px 10px;margin:2px 4px 2px 0}.fam-tabs button[aria-pressed=true]{background:var(--accent);color:#fff}' });
  document.head.append(style);

  const titles = () => { const t = {}; for (const l of window.GL_LESSONS || []) t[l.id] = l.title; for (const q of window.GL_NSC || []) t['nsc:' + q.id] = 'Exam practice: ' + q.title; return t; };
  const labList = () => [...document.querySelectorAll('#lab-pick option')].map(o => ({ id: o.value, title: o.textContent }));
  const current = () => { const m = me(); return F.report({ name: m.name || 'You', goal: m.goal, activity: GL_TRACK.read(), progress: get('gl-progress', {}), checkpoints: get('gl-checkpoints', {}), games: get('gl-game-best', {}), labs: labList(), titles: titles() }, Date.now()); };

  const STARTERS = ['What was the most surprising thing you saw in “{t}”?', 'Can you explain “{t}” to me in two sentences?', 'If you could change one setting in “{t}”, what do you think would happen?', 'What is one question “{t}” made you want to ask?', 'Show me your favourite part of “{t}”.'];
  const pct = v => (v == null ? '—' : v + '%');
  const dot = d => h('div', { class: 'fam-dot' + (d.active ? ' on' : '') }, h('b', { text: d.active ? '✓' : '–', 'aria-hidden': 'true' }), new Date(d.date + 'T12:00').toLocaleDateString(undefined, { weekday: 'short' }), h('span', { class: 'sr-only', text: d.active ? ' active, ' + d.min + ' minutes' : ' no activity' }));
  const ring = pctv => { const R = 42, c = 2 * Math.PI * R; return svg('svg', { width: 110, height: 110, viewBox: '0 0 110 110', role: 'img', 'aria-label': 'Weekly goal ' + pctv + ' percent' }, svg('circle', { cx: 55, cy: 55, r: R, fill: 'none', stroke: '#8883', 'stroke-width': 10 }), svg('circle', { cx: 55, cy: 55, r: R, fill: 'none', stroke: '#1a9850', 'stroke-width': 10, 'stroke-dasharray': (c * pctv / 100) + ' ' + c, transform: 'rotate(-90 55 55)', 'stroke-linecap': 'round' }), svg('text', { x: 55, y: 61, 'text-anchor': 'middle', 'font-size': 20, fill: 'currentColor' }, pctv + '%')); };

  function marksTable(r) { const m = r.marks, row = (n, c) => [n, c.n, c.of ? c.right + ' / ' + c.of : '—', pct(c.pct)]; return table(['Marks from', 'Items', 'Score', 'Percent'], [row('Lessons', m.lessons), row('Exam practice', m.exams), row('Lab checkpoints', m.checkpoints), row('Challenge games', m.games), ['Overall (average of the above)', '', '', pct(m.overall)]]); }
  const honest = () => note('Time is active time only: the app open and used in the last minute. Marks are practice scores from this app, not school grades. Nothing is sent anywhere; this report was made on the device it describes.');

  // ---------- learner ----------
  function learner(root) {
    const r = current();
    root.append(h('h3', { text: r.name === 'You' ? 'My progress' : r.name + '’s progress' }),
      h('div', { class: 'fam-stats' }, h('div', { class: 'card' }, ring(r.week.goalPct), h('div', { text: r.week.minutes + ' of ' + r.goal + ' minutes this week' })), h('div', { class: 'card' }, h('div', { class: 'fam-big', text: r.streak }), 'day streak', h('br'), h('small', { text: r.streak ? 'Keep it going!' : 'Do 1 minute today to start one.' })), h('div', { class: 'card' }, h('div', { class: 'fam-big', text: r.touched }), 'of ' + r.labs.length + ' labs tried'), h('div', { class: 'card' }, h('div', { class: 'fam-big', text: pct(r.marks.overall) }), 'average mark')),
      h('div', { class: 'fam-dots', role: 'group', 'aria-label': 'The last 7 days' }, r.week.days.map(dot)),
      h('p', {}, r.badges.length ? r.badges.map(b => h('span', { class: 'fam-badge', text: '★ ' + b })) : 'Try a lab to earn your first badge.'),
      h('h4', { text: 'Your next steps' }));
    const todo = r.labs.filter(l => l.status === 'not started').slice(0, 3).map(l => h('li', {}, 'Try ', h('a', { href: '#', onclick: e => { e.preventDefault(); window.openLab(l.id); }, text: l.title }), '.')), redo = r.labs.filter(l => l.cp.attempts && l.cp.best < l.cp.of).slice(0, 2).map(l => h('li', {}, 'Revisit ', h('a', { href: '#', onclick: e => { e.preventDefault(); window.openLab(l.id); }, text: l.title }), ' and retry its two questions.'));
    root.append(h('ul', {}, [...redo, ...todo].length ? [...redo, ...todo] : h('li', { text: 'You have tried every lab. Pick one to master or try the challenges.' })), h('h4', { text: 'Your marks' }), marksTable(r),
      h('details', { class: 'card' }, h('summary', { text: 'What is recorded about me?' }), h('p', { text: 'Only this: the minutes you actively use each lab or tab, how many times you open a lab, your answers’ scores in lessons, exams, lab checkpoints and challenge games, and your nickname and weekly goal. Parents see exactly this same report. Not recorded: anything you type or load, names of people, your location, or anything online.' })),
      h('p', {}, button('Save a report file for my parent', () => dl('genome-lab-report-' + (r.name || 'me').replace(/\W+/g, '-') + '.json', JSON.stringify({ format: 'gl-family', v: 1, created: new Date().toISOString(), report: r }, null, 1), 'application/json')), ' ', h('span', { class: 'hint', text: 'You choose when to send it (WhatsApp, e-mail or USB).' })), honest());
  }

  // ---------- parent ----------
  function dash(root, r) {
    const prevd = r.week.minutes - r.week.prevMinutes;
    root.append(h('div', { class: 'fam-banner ' + r.status.level, role: 'status' }, h('b', { text: { on: '✓ On track', quiet: '• A quiet week', none: '○ Not started yet' }[r.status.level] + ' (' + r.name + '). ' }), r.status.message),
      h('div', { class: 'fam-stats' }, h('div', { class: 'card' }, h('div', { class: 'fam-big', text: r.week.activeDays + ' / 7' }), 'days active'), h('div', { class: 'card' }, h('div', { class: 'fam-big', text: r.week.minutes }), 'minutes this week (goal ' + r.goal + ')', h('br'), h('small', { text: (prevd >= 0 ? '▲ ' : '▼ ') + Math.abs(prevd) + ' min compared with last week' })), h('div', { class: 'card' }, h('div', { class: 'fam-big', text: r.streak }), 'day streak'), h('div', { class: 'card' }, h('div', { class: 'fam-big', text: pct(r.marks.overall) }), 'average mark')),
      h('div', { class: 'fam-dots', role: 'group', 'aria-label': 'The last 7 days' }, r.week.days.map(dot)));
    const cv = canvas('fam-cv', 480, 200, 'Active minutes per day for the last 14 days'); root.append(h('h4', { text: 'Minutes per day, last 14 days' }), cv);
    bars(cv, r.fortnight.map(d => d.date.slice(8)), [{ name: 'minutes', color: C.teal, values: r.fortnight.map(d => d.min) }], { label: 'Active minutes per day for the last 14 days', ymax: Math.max(10, ...r.fortnight.map(d => d.min)) * 1.1 });
    const used = r.labs.filter(l => l.status !== 'not started').sort((a, b) => b.weekMin - a.weekMin || b.min - a.min), unused = r.labs.filter(l => l.status === 'not started');
    root.append(h('h4', { text: 'Labs worked on (' + used.length + ' of ' + r.labs.length + ')' }), used.length ? h('div', { style: 'overflow-x:auto' }, table(['Lab', 'Status', 'Minutes (this week / total)', 'Last used', 'Checkpoint'], used.map(l => [l.title, l.status, l.weekMin + ' / ' + l.min, l.last || '—', l.cp.attempts ? l.cp.best + ' of ' + l.cp.of : '—']))) : note('No labs opened yet.'),
      unused.length ? h('details', {}, h('summary', { text: 'Labs not started yet (' + unused.length + ')' }), h('p', { text: unused.map(l => l.title).join(' · ') })) : '',
      h('h4', { text: 'Marks' }), marksTable(r), h('div', { class: 'row' }, h('div', {}, h('h4', { text: 'Doing well' }), h('ul', {}, r.strengths.length ? r.strengths.map(s => h('li', { text: s })) : h('li', { text: 'Strengths appear as checkpoints are completed.' }))), h('div', {}, h('h4', { text: 'Could use a hand' }), h('ul', {}, r.needsHelp.length ? r.needsHelp.map(s => h('li', { text: s })) : h('li', { text: 'Nothing flagged. Great.' })))));
    const top = r.labs.find(l => l.id === r.topLab) || used[0];
    root.append(h('h4', { text: 'A way to help this week' }), h('p', { text: top ? STARTERS[(new Date().getDate()) % STARTERS.length].replace('{t}', top.title) : 'Sit with them for ten minutes in any lab and ask what they notice.' }), h('p', { class: 'hint', text: 'Curiosity helps more than checking. Ask them to show you something, rather than asking for a score.' }),
      h('p', {}, button('Print this report', () => printReport(r)), ' ', button('Download CSV', () => dl('genome-lab-' + r.name.replace(/\W+/g, '-') + '.csv', csv(r), 'text/csv'))), honest());
  }
  const csv = r => { const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; return ['lab,status,minutes_total,minutes_this_week,last_used,checkpoint_best,checkpoint_of', ...r.labs.map(l => [l.title, l.status, l.min, l.weekMin, l.last, l.cp.best, l.cp.of].map(q).join(','))].join('\n') + '\n'; };
  function printReport(r) { let a = $('print-area'); if (!a) { a = h('div', { id: 'print-area' }); document.body.append(a); } const k = h('div'); dash(k, r); a.replaceChildren(h('h1', { text: 'Genome Lab weekly report: ' + r.name }), h('p', { text: 'Week ending ' + r.asOf }), ...k.childNodes); window.print(); }

  function settings(root, rerender) {
    const m = me(), d = h('details', { class: 'card' }, h('summary', { text: 'Settings for this device (parent)' })), name = h('input', { value: m.name, 'aria-label': 'Nickname', placeholder: 'Nickname (optional)' }), goal = h('input', { type: 'number', min: 10, max: 600, step: 10, value: m.goal, 'aria-label': 'Weekly goal in minutes' }), pin = h('input', { type: 'password', inputmode: 'numeric', maxlength: 8, 'aria-label': 'New PIN', placeholder: '4 to 8 digits' }), msg = h('p', { role: 'status', class: 'hint' });
    d.append(h('label', {}, 'Nickname ', name), ' ', h('label', {}, 'Weekly goal (minutes) ', goal), ' ', button('Save', () => { const x = me(); x.name = name.value.trim().slice(0, 30); x.goal = Math.max(10, Math.min(600, +goal.value || 60)); put('gl-family-me', x); rerender(); }),
      h('br'), h('label', {}, 'Parent PIN ', pin), ' ', button(m.pin ? 'Change PIN' : 'Set PIN', async () => { if (!/^\d{4,8}$/.test(pin.value)) { msg.textContent = 'Use 4 to 8 digits.'; return; } const x = me(), salt = Math.random().toString(36).slice(2); x.pin = { salt, hash: await hash(pin.value, salt) }; put('gl-family-me', x); sessionStorage.setItem('gl-fam-ok', '1'); msg.textContent = 'PIN saved.'; pin.value = ''; }), m.pin ? button('Remove PIN', () => { const x = me(); x.pin = null; put('gl-family-me', x); rerender(); }) : '',
      h('p', { class: 'hint', text: 'The PIN keeps casual changes out on a shared device. It is not strong security: anyone who can use your device’s browser storage can bypass it.' }),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !GL_TRACK.isOn(), onchange: e => GL_TRACK.pause(e.target.checked) }), ' Pause recording (this session)'), h('br'),
      button('Delete all recorded activity', () => { if (confirm('Delete all recorded time and lab use on this device? Marks stay.')) { GL_TRACK.reset(); rerender(); } }), msg);
    root.append(d);
  }

  function parent(root) {
    const m = me(), kids = get('gl-family-kids', {});
    const render = () => { root.replaceChildren(); parent(root); };
    if (m.pin && sessionStorage.getItem('gl-fam-ok') !== '1') {
      const inp = h('input', { type: 'password', inputmode: 'numeric', 'aria-label': 'Parent PIN' }), msg = h('p', { role: 'status', class: 'hint' });
      root.append(h('h3', { text: 'Parent view' }), h('p', { text: 'Enter the parent PIN to open the report.' }), h('label', {}, 'PIN ', inp), ' ', button('Open', async () => { if (await hash(inp.value, m.pin.salt) === m.pin.hash) { sessionStorage.setItem('gl-fam-ok', '1'); render(); } else msg.textContent = 'That PIN is not right.'; }), msg, h('p', { class: 'hint', text: 'Forgotten PIN: it can be reset by clearing Genome Lab’s data for this site, which also clears progress.' })); return;
    }
    const sel = h('select', { 'aria-label': 'Learner' }, new Option('This device' + (m.name ? ' (' + m.name + ')' : ''), '__me'), ...Object.keys(kids).map(n => new Option(n + ' (report file, ' + kids[n].report.asOf + ')', n)));
    const body = h('div'), file = h('input', { type: 'file', accept: '.json', multiple: true, 'aria-label': 'Open report files' });
    file.onchange = async () => { const ok = []; for (const f of file.files) { try { const j = JSON.parse(await f.text()); if (j.format !== 'gl-family' || !j.report || !Array.isArray(j.report.labs)) throw 0; const k = get('gl-family-kids', {}); const nm = String(j.report.name || 'Learner').slice(0, 30); if (!k[nm] || k[nm].report.asOf <= j.report.asOf) k[nm] = { report: j.report, imported: new Date().toISOString() }; put('gl-family-kids', k); ok.push(nm); } catch (e) { } } msg.textContent = ok.length ? 'Opened: ' + ok.join(', ') : 'That is not a Genome Lab report file.'; if (ok.length) { render(); } };
    const msg = h('p', { role: 'status', class: 'hint' });
    const show = () => { body.replaceChildren(); dash(body, sel.value === '__me' ? current() : kids[sel.value].report); if (sel.value !== '__me') body.append(button('Remove this report', () => { const k = get('gl-family-kids', {}); delete k[sel.value]; put('gl-family-kids', k); render(); })); };
    sel.onchange = show; root.append(h('h3', { text: 'Parent view' }), h('div', { class: 'row' }, h('label', {}, 'Learner ', sel), h('label', {}, 'Add a report file from another device ', file)), msg, body); show(); settings(root, render);
  }

  // ---------- tab ----------
  const tabs = $('tabs'); if (!tabs) return;
  const btn = h('button', { role: 'tab', 'data-tab': 'family', text: 'Family' }), pane = h('section', { id: 'pane-family', role: 'tabpanel', 'data-pane': 'family', hidden: true });
  tabs.append(btn); $('pane-data').after(pane); btn.addEventListener('click', () => draw());
  let view = 'learner';
  function draw() {
    pane.replaceChildren(h('h2', { text: 'Family: progress for learners and parents' }), h('p', { class: 'hint', text: 'Every lab counts here. Time and marks stay on this device. Learner and parent see the same facts.' }));
    const lb = button('My progress', () => { view = 'learner'; draw(); }), pb = button('Parent view', () => { view = 'parent'; draw(); });
    lb.setAttribute('aria-pressed', String(view === 'learner')); pb.setAttribute('aria-pressed', String(view === 'parent'));
    const body = h('div'); pane.append(h('div', { class: 'row fam-tabs', role: 'group', 'aria-label': 'View' }, lb, pb), body); (view === 'learner' ? learner : parent)(body);
    if (window.GL_PROMO) body.append(GL_PROMO.card(view));
  }
  window.GL_FAMILY_UI = { draw };
})();
