// The learner's syllabus and grade (shared by Genome Lab and Geography Lab). Topic lists are in topics.js. Kept on this device only.
(function () {
  const el = (t, a, ...kids) => { const e = document.createElement(t); for (const k in a || {}) if (a[k] != null) k === 'text' ? e.textContent = a[k] : k === 'onclick' || k === 'onchange' ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...kids.flat().filter(x => x != null && x !== '')); return e; };
  const KEY = 'gss-course', SYL = { egcse: ['Eswatini EGCSE', ['45']], caps: ['South Africa CAPS', ['4', '5', '6', '7', '8', '9', '10', '11', '12']], ieb: ['South Africa IEB', ['10', '11', '12']] };
  const gradeName = g => g === '45' ? 'Form 4 and 5' : 'Grade ' + g;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const get = () => { const c = read(); return c && SYL[c.s] && SYL[c.s][1].includes(c.g) ? c : null; };
  const listeners = [], on = f => listeners.push(f);
  const set = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { } listeners.forEach(f => f(get())); };
  const name = c => SYL[c.s][0] + ', ' + gradeName(c.g);
  // IEB examines the CAPS content, so it uses the CAPS topic list
  const topics = c => ((window.GSS_TOPICS || {})[c.s === 'ieb' ? 'caps' : c.s] || {})[c.g] || [];
  const WORD = { G: 'In this app', P: 'Partly in this app', N: 'Not in this app yet' };
  const counts = list => ['G', 'P', 'N'].map(r => list.filter(t => t[1] === r).length);
  const summary = list => { const [g, p, n] = counts(list); return g + ' of ' + list.length + ' topics here, ' + p + ' partly, ' + n + ' not yet'; };
  const honest = c => 'Topic headings only, judged by the makers and not yet checked by a teacher.' + (c.s === 'ieb' ? ' IEB uses the CAPS topics: check your own IEB assessment guidelines.' : '');

  function picker(done) {
    const c = get(), s = el('select', { id: 'course-syl' }, el('option', { value: '', text: 'Choose one' }), Object.keys(SYL).map(k => el('option', { value: k, text: SYL[k][0] }))), g = el('select', { id: 'course-grade' }), msg = el('p', { class: 'hint', role: 'status' });
    const fill = () => { const l = SYL[s.value] ? SYL[s.value][1] : []; g.replaceChildren(...l.map(v => el('option', { value: v, text: gradeName(v) }))); g.disabled = !l.length; };
    s.onchange = () => { msg.textContent = ''; fill(); }; if (c) s.value = c.s; fill(); if (c) g.value = c.g;
    return el('fieldset', { class: 'course-pick' }, el('legend', { text: 'What are you studying?' }), el('div', { class: 'row' }, el('label', {}, el('span', { text: 'Syllabus' }), el('br'), s), el('label', {}, el('span', { text: 'Grade' }), el('br'), g),
      el('button', { type: 'button', text: 'Show my topics', onclick: () => { if (!SYL[s.value]) { msg.textContent = 'Choose a syllabus first.'; s.focus(); return; } editing = false; s.closest('fieldset').remove(); set({ s: s.value, g: g.value }); done(true); } }),
      el('button', { type: 'button', text: c ? 'Cancel' : 'Not now', onclick: () => { if (!c) { try { localStorage.setItem(KEY, '{}'); } catch (e) { } } editing = false; s.closest('fieldset').remove(); done(false); } })), msg);
  }

  // o: { done: Set of tried lab ids, labs: [{id, title}], open(id) }
  let editing = false, open = false;
  function panel(box, o) {
    const draw = () => {
      const c = get();
      if (box.querySelector('.course-pick') && (editing || !read())) return; // keep what is being chosen while the list redraws
      if (editing || (!c && !read())) { box.replaceChildren(picker(() => { open = !!get(); draw(); const f = box.querySelector('summary,button'); if (f) f.focus(); })); return; }
      if (!c) { box.replaceChildren(el('p', {}, el('button', { type: 'button', text: 'Choose my syllabus and grade', onclick: () => { editing = true; draw(); box.querySelector('select').focus(); } }))); return; }
      const list = topics(c), d = el('details', { class: 'course' }, el('summary', { text: 'My topics, ' + name(c) + ': ' + summary(list) }), el('p', { class: 'hint', text: honest(c) }),
        el('ul', { class: 'courselist' }, list.map(([t, r, ids]) => { const labs = ids.map(i => o.labs.find(l => l.id === i)).filter(Boolean), tried = labs.filter(l => o.done.has(l.id)).length;
          return el('li', {}, el('b', { text: t }), el('span', { class: 'hint', text: WORD[r] + (labs.length ? '. ' + tried + ' of ' + labs.length + ' labs tried' : '') }), labs.length ? el('span', { class: 'row' }, labs.map(l => el('button', { type: 'button', text: l.title, onclick: () => o.open(l.id) }))) : null); })),
        el('p', {}, el('button', { type: 'button', text: 'Change syllabus or grade', onclick: () => { editing = true; draw(); box.querySelector('select').focus(); } })));
      d.open = open; d.addEventListener('toggle', () => { open = d.open; }); box.replaceChildren(d);
    };
    draw();
  }

  // progress by syllabus topic, from a Family report (labs: [{id, title, status}])
  function report(r) {
    const c = get(); if (!c) return el('p', { class: 'hint', text: 'Choose a syllabus and grade on the Labs page to see progress by topic.' });
    const tried = new Set(r.labs.filter(l => l.status !== 'not started').map(l => l.id)), have = new Set(r.labs.map(l => l.id));
    const rows = topics(c).map(([t, rate, ids]) => { const l = ids.filter(i => have.has(i)); return [t, WORD[rate], l.length ? l.filter(i => tried.has(i)).length + ' of ' + l.length : 'No lab']; });
    return el('div', {}, el('h4', { text: 'Progress by topic: ' + name(c) }), el('p', { class: 'hint', text: 'Trying a lab is a start, not proof the topic is learnt. ' + honest(c) }),
      el('div', { style: 'overflow-x:auto' }, el('table', { class: 'bytopic' }, el('thead', {}, el('tr', {}, ['Topic', 'Content', 'Labs tried'].map(x => el('th', { scope: 'col', text: x })))), el('tbody', {}, rows.map(x => el('tr', {}, x.map(v => el('td', { text: v }))))))));
  }
  // the chosen grade's topic names that use this lab
  const topicsOf = id => { const c = get(); return c ? topics(c).filter(t => t[2].includes(id)).map(t => t[0]) : []; };
  window.GSS_COURSE = { get, set, on, topics, topicsOf, gradeName, panel, report, SYL };
})();
