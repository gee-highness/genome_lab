// Teacher tools (Learn tab): printable worksheets and teacher guides, assignment files, results files, class gradebook (CSV), xAPI statements.
// Everything works with files the teacher and learners pass around (USB, WhatsApp, email): no accounts, no server.
(function () {
  const { h } = window.GLH;
  const dl = (name, text, type) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove(); };
  const prog = () => { try { return JSON.parse(localStorage.getItem('gl-progress') || '{}'); } catch (e) { return {}; } };
  const mcTotal = l => l.qs.filter(q => !q.t).length;
  const examTotal = q => q.parts.reduce((a, p) => a + p.m, 0);
  const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const label = id => id.startsWith('nsc:') ? (((window.GL_NSC || []).find(q => 'nsc:' + q.id === id) || {}).title || id) : (((window.GL_LESSONS || []).find(l => l.id === id) || {}).title || id);

  // ---- printing ----
  function print(l, teacher) {
    let a = document.getElementById('print-area'); if (!a) { a = h('div', { id: 'print-area' }); document.body.append(a); }
    const k = [h('h1', { text: l.title + (teacher ? ' (teacher guide)' : ' (worksheet)') }), h('p', { text: 'Name: ____________________   Date: ____________   Class: ________' }), h('h2', { text: 'Key ideas' }), h('ol', {}, l.steps.map(s => h('li', { text: s }))), h('h2', { text: 'Questions' })];
    l.qs.forEach((q, i) => {
      const box = h('div', { style: 'margin:0 0 12px;break-inside:avoid' }, h('p', {}, h('b', { text: (i + 1) + '. ' }), q.q));
      if (!q.t) box.append(h('ul', { style: 'list-style:none;padding-left:8px' }, q.o.map((o, j) => h('li', { text: (teacher && j === q.a ? '☑ ' : '☐ ') + o + (teacher && j === q.a ? '  ← correct' : '') }))), teacher ? h('p', { text: 'Why: ' + q.why }) : null);
      else box.append(teacher ? h('p', {}, h('b', { text: 'Model answer: ' }), q.model, h('br'), h('b', { text: 'Marking points: ' }), q.points.join('; ')) : h('p', { text: '_______________________________________________\n_______________________________________________' }));
      k.push(box);
    });
    k.push(h('p', { style: 'font-size:11px', text: 'Genome Lab (Apache-2.0). Syllabus links are at topic level; check your own syllabus. Information only, not medical advice.' }));
    a.replaceChildren(...k); window.print();
  }

  // ---- panel ----
  function panel(pane) {
    const d = h('details', { class: 'card' }, h('summary', { text: 'Teacher tools' }));
    const body = h('div'); d.append(body);
    // assignment builder
    const cls = h('input', { value: 'Class 1', 'aria-label': 'Class name' }), due = h('input', { type: 'date', 'aria-label': 'Due date' });
    const items = [...(window.GL_LESSONS || []).map(l => ['l:' + l.id, l.title + ' (lesson)']), ...(window.GL_NSC || []).map(q => ['e:' + q.id, q.title + ' (Grade ' + q.grade + ' exam, ' + examTotal(q) + ' marks)'])];
    const checks = items.map(([id, t]) => { const c = h('input', { type: 'checkbox', value: id }); return [c, h('label', { class: 'chk' }, c, ' ' + t, h('br'))]; });
    body.append(h('h4', { text: 'Make an assignment file' }), h('label', {}, 'Class: ', cls), ' ', h('label', {}, 'Due: ', due), h('div', { style: 'max-height:180px;overflow:auto;border:1px solid #ccc;padding:6px;margin:6px 0' }, checks.map(c => c[1])),
      h('button', { text: 'Save assignment file', onclick: () => { const sel = checks.filter(c => c[0].checked).map(c => c[0].value); if (!sel.length) return; dl('assignment-' + cls.value.replace(/\W+/g, '-') + '.json', JSON.stringify({ format: 'gl-assignment', v: 1, class: cls.value, due: due.value, items: sel }, null, 1), 'application/json'); } }),
      h('p', { class: 'hint', text: 'Send the file to learners (USB, WhatsApp, email). They open it under “Learner tools”.' }));
    // learner tools
    const alias = h('input', { 'aria-label': 'Name or code', placeholder: 'Name or code (optional)' }), as = h('div');
    const showAssign = () => { let a = null; try { a = JSON.parse(localStorage.getItem('gl-assign') || 'null'); } catch (e) { } as.replaceChildren(); if (!a) return; const p = prog();
      as.append(h('b', { text: a.class + (a.due ? ' (due ' + a.due + ')' : '') }), h('ul', {}, a.items.map(i => { const id = i.startsWith('e:') ? 'nsc:' + i.slice(2) : i.slice(2), r = p[id]; return h('li', { text: label(id) + (r ? ' — ' + r.right + '/' + r.of : ' — not done') }); }))); };
    const af = h('input', { type: 'file', accept: '.json', 'aria-label': 'Assignment file', onchange: async e => { try { const a = JSON.parse(await e.target.files[0].text()); if (a.format !== 'gl-assignment') throw 0; localStorage.setItem('gl-assign', JSON.stringify(a)); showAssign(); } catch (x) { as.textContent = 'That is not a Genome Lab assignment file.'; } } });
    body.append(h('h4', { text: 'Learner tools' }), h('label', {}, 'Open an assignment: ', af), as, h('label', {}, 'Name or code: ', alias), ' ',
      h('button', { text: 'Save my results file', onclick: () => dl('results-' + (alias.value || 'me').replace(/\W+/g, '-') + '.json', JSON.stringify({ format: 'gl-results', v: 1, student: alias.value || 'anonymous', date: new Date().toISOString().slice(0, 10), progress: prog() }, null, 1), 'application/json') }));
    showAssign();
    // gradebook
    const gb = h('input', { type: 'file', accept: '.json', multiple: true, 'aria-label': 'Results files' });
    const readAll = async () => { const out = []; for (const f of gb.files) { try { const r = JSON.parse(await f.text()); if (r.format === 'gl-results') out.push(r); } catch (e) { } } return out; };
    const msg = h('p', { class: 'hint', role: 'status' });
    body.append(h('h4', { text: 'Class gradebook' }), h('label', {}, 'Results files from learners: ', gb), h('br'),
      h('button', { text: 'Make gradebook CSV', onclick: async () => { const rs = await readAll(); if (!rs.length) { msg.textContent = 'Choose one or more results files.'; return; }
        const ids = [...new Set(rs.flatMap(r => Object.keys(r.progress)))].sort(), rows = [['Student', 'Date', ...ids.map(label), 'Total %'].map(csvCell).join(',')];
        for (const r of rs) { let a = 0, b = 0; const cells = ids.map(i => { const p = r.progress[i]; if (!p) return ''; a += p.right; b += p.of; return p.right + '/' + p.of; }); rows.push([r.student, r.date, ...cells, b ? Math.round(100 * a / b) : ''].map(csvCell).join(',')); }
        dl('gradebook.csv', rows.join('\n'), 'text/csv'); msg.textContent = rs.length + ' learners in the gradebook.'; } }), ' ',
      h('button', { text: 'Make xAPI statements (LMS)', onclick: async () => { const rs = await readAll(); if (!rs.length) { msg.textContent = 'Choose one or more results files.'; return; }
        const st = rs.flatMap(r => Object.entries(r.progress).map(([id, p]) => ({ actor: { objectType: 'Agent', account: { homePage: 'urn:genome-lab:learner', name: r.student } }, verb: { id: 'http://adlnet.gov/expapi/verbs/completed', display: { 'en-US': 'completed' } }, object: { objectType: 'Activity', id: 'https://github.com/gee-highness/gss-labs/activity/' + id.replace(':', '/'), definition: { name: { 'en-US': label(id) } } }, result: { score: { raw: p.right, min: 0, max: p.of, scaled: p.of ? p.right / p.of : 0 } }, timestamp: (p.when || r.date) + 'T12:00:00Z' })));
        dl('xapi-statements.json', JSON.stringify(st, null, 1), 'application/json'); msg.textContent = st.length + ' statements saved.'; } }), msg);
    pane.append(d);
  }
  window.GL_TEACH = { print, panel };
  window.setupTeacher = () => { const p = document.getElementById('pane-learn'); if (p && !p.querySelector('details.card')) panel(p); };
})();
