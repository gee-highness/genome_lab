// Learn tab: syllabus picker, lessons, quizzes with worked answers, progress saved on this device, results export/import.
(function () {
  const { h, $ } = window.GLH;
  const SYL = [['', 'All syllabuses'], ['EGCSE', 'Eswatini EGCSE Biology (6884)'], ['IGCSE', 'Cambridge IGCSE Biology (0610)'], ['GCSE', 'GCSE Biology (UK)'], ['IB', 'IB Biology'], ['AP', 'AP Biology'], ['NGSS', 'NGSS (USA)'], ['CBSE', 'CBSE / NCERT (India)'], ['CAPS-IP', 'South Africa: CAPS Intermediate Phase (Gr 4–6)'], ['CAPS-SP', 'South Africa: CAPS Senior Phase Natural Sciences (Gr 7–9)'], ['CAPS', 'South Africa: CAPS Life Sciences / NSC (Gr 10–12)'], ['IEB', 'South Africa: IEB (follows CAPS content; check IEB guidelines)'], ['UNI', 'University first-year (generic)'], ['WAEC', 'WAEC / WASSCE'], ['A level', 'A level / Pre-U']];
  const KEY = 'gl-progress';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const save = p => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { } };
  const download = (name, text, type) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove(); };

  const tagOf = l => { const v = (document.getElementById('learn-syl') || {}).value; return l.tags[v] || (v === 'IEB' ? l.tags.CAPS : undefined); };
  function lessonView(box, l, back) {
    box.replaceChildren();
    const prog = load(), got = {};
    box.append(h('button', { text: '← All lessons', onclick: back }), h('h3', { text: l.title }), h('p', { class: 'hint', text: 'About ' + l.min + ' minutes. Syllabus links: ' + Object.entries(l.tags).map(([k, v]) => k + ' ' + v).join('; ') + ' (topic level; check your own syllabus).' }));
    const ol = h('ol'); for (const s of l.steps) ol.append(h('li', { text: s })); box.append(ol);
    box.append(h('button', { class: 'primary', text: 'Try it in the lab', onclick: () => { if (l.lab === 'gene') showTab('lab'); else if (l.lab === 'inherit') showTab('inherit'); else if (l.lab === 'med') showTab('med'); else openLab(l.lab); } }));
    const ev = h('div', { class: 'card' }); box.append(ev);
    window.__TAURI__.core.invoke('evidence_section', { name: 'refs' }).then(txt => {
      const d = JSON.parse(txt || '{}'), ids = (d.lessons || {})[l.id] || [], byId = Object.fromEntries((d.refs || []).map(r => [r.pmid, r]));
      if (!ids.length) return;
      ev.append(h('b', { text: 'Further reading' }), h('p', { class: 'hint', text: d.attribution }));
      const ul = h('ul'); for (const i of ids) { const r = byId[i]; if (!r) continue; ul.append(h('li', {}, r.authors + ' (' + r.year + '). ' + r.title + ' ', h('i', { text: r.journal }), '. ', r.doi ? h('a', { href: 'https://doi.org/' + r.doi, target: '_blank', rel: 'noopener', text: 'DOI ' + r.doi }) : 'PubMed ' + r.pmid, ' ', h('span', { class: 'hint', text: (r.review ? 'review' : 'research') + (r.pmc ? ', free full text (PMC)' : '') }))); }
      ev.append(ul);
    }).catch(() => { });
    box.append(h('h4', { text: 'Check yourself' }));
    const score = h('p', { class: 'hint', role: 'status' }); let done = 0, right = 0, mc = l.qs.filter(q => !q.t).length;
    l.qs.forEach((q, n) => {
      const fb = h('div', { class: 'hint', role: 'status' }), card = h('fieldset', { class: 'card' }, h('legend', { text: 'Question ' + (n + 1) }), h('p', { text: q.q }));
      if (!q.t) {
        q.o.forEach((o, i) => card.append(h('button', {
          class: 'opt', text: o, onclick: ev => {
            if (got[n] != null) return; got[n] = i; done++; if (i === q.a) right++;
            ev.target.classList.add(i === q.a ? 'ok' : 'bad'); fb.textContent = (i === q.a ? 'Correct. ' : 'Not quite. ') + q.why;
            if (done === mc) { score.textContent = 'Score: ' + right + ' of ' + mc; prog[l.id] = { right, of: mc, when: new Date().toISOString().slice(0, 10) }; save(Object.assign(load(), prog)); }
          }
        })));
      } else {
        const ta = h('textarea', { rows: 3, placeholder: 'Write your answer here', 'aria-label': 'Your answer' });
        card.append(ta, h('button', { text: 'Show model answer', onclick: () => { fb.replaceChildren(h('b', { text: 'Model answer: ' }), q.model, h('br'), h('b', { text: 'Marking points: ' }), q.points.join('; ') + '. Compare your answer and give yourself a mark for each point.'); } }));
      }
      card.append(fb); box.append(card);
    });
    box.append(score);
  }

  function summary(box) {
    const p = load(), rows = window.GL_LESSONS.filter(l => p[l.id]);
    box.replaceChildren(h('h3', { text: 'My progress' }));
    if (!rows.length) { box.append(h('p', { text: 'No quizzes completed yet. Pick a lesson and answer the questions.' })); }
    else { const t = h('table'); t.append(h('tr', {}, h('th', { text: 'Lesson' }), h('th', { text: 'Score' }), h('th', { text: 'Date' }))); for (const l of rows) t.append(h('tr', {}, h('td', { text: l.title }), h('td', { text: p[l.id].right + ' / ' + p[l.id].of }), h('td', { text: p[l.id].when }))); box.append(t); }
    const name = h('input', { type: 'text', placeholder: 'Student name or ID (optional)', 'aria-label': 'Student name' });
    box.append(h('p', {}, name), h('button', { text: 'Export results (CSV)', onclick: () => download('genome-lab-results.csv', 'student,lesson,right,of,date\n' + window.GL_LESSONS.filter(l => p[l.id]).map(l => [JSON.stringify(name.value), JSON.stringify(l.title), p[l.id].right, p[l.id].of, p[l.id].when].join(',')).join('\n') + '\n', 'text/csv') }),
      h('button', { text: 'Export results (JSON)', onclick: () => download('genome-lab-results.json', JSON.stringify({ student: name.value, results: p }, null, 1), 'application/json') }),
      h('button', { text: 'Reset progress on this device', onclick: () => { if (confirm('Clear all saved quiz scores on this device?')) { save({}); summary(box); } } }),
      h('p', { class: 'hint', text: 'Results stay on this device. Teachers can collect the exported files from students and join them in a spreadsheet.' }));
  }

  window.setupLearn = function () {
    const pane = $('learn-body'); if (!pane) return;
    const sel = h('select', { id: 'learn-syl', 'aria-label': 'Syllabus' }); for (const [v, t] of SYL) sel.append(new Option(t, v));
    try { sel.value = localStorage.getItem('gl-syl') || ''; } catch (e) { }
    const list = h('div'), prog = h('div');
    const home = () => {
      const p = load(); list.replaceChildren(); try { localStorage.setItem('gl-syl', sel.value); } catch (e) { }
      const ls = window.GL_LESSONS.filter(l => !sel.value || tagOf(l));
      list.append(h('p', { class: 'hint', text: ls.length + ' lessons' + (sel.value ? ' linked to ' + sel.options[sel.selectedIndex].text : '') + '. Links are at topic level; always check your own syllabus document.' }));
      for (const l of ls) list.append(h('div', { class: 'card' }, h('b', { text: l.title }), ' ', h('span', { class: 'hint', text: l.min + ' min' + (sel.value ? ' · ' + sel.value + ' ' + tagOf(l) : '') + (p[l.id] ? ' · score ' + p[l.id].right + '/' + p[l.id].of : '') }), h('br'), h('button', { text: p[l.id] ? 'Review' : 'Start', onclick: () => lessonView(list, l, home) })));
      summary(prog);
    };
    sel.onchange = home; pane.replaceChildren(h('label', {}, h('span', { text: 'My syllabus' }), h('br'), sel), list, prog); home();
  };
})();
