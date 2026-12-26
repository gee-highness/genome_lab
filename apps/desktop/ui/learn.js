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
    box.append(h('button', { text: 'Print worksheet', onclick: () => GL_TEACH.print(l, false) }), ' ', h('button', { text: 'Print teacher guide', onclick: () => GL_TEACH.print(l, true) }));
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


  // ---------- NSC-style exam practice ----------
  function examView(box, q, back) {
    box.replaceChildren();
    const total = q.parts.reduce((a, x) => a + x.m, 0), got = {}, tick = h('p', { class: 'hint', role: 'status' });
    const upd = () => { const sc = Object.values(got).reduce((a, b) => a + b, 0); tick.textContent = 'Marks so far: ' + sc + ' of ' + total; const p = load(); p['nsc:' + q.id] = { right: sc, of: total, when: new Date().toISOString().slice(0, 10) }; save(p); };
    box.append(h('button', { text: '← All exam questions', onclick: back }), h('h3', { text: q.title + ' (' + total + ' marks)' }), h('p', { class: 'hint', text: q.topic + '. Original practice question in NSC style; not a past paper.' }));
    for (const line of q.intro.split('\n')) box.append(h('p', { text: line }));
    for (const p of q.parts) {
      const card = h('fieldset', { class: 'card' }, h('legend', { text: p.n + '  (' + p.m + (p.m === 1 ? ' mark)' : ' marks)') }), h('p', { text: p.q })), fb = h('div', { class: 'hint', role: 'status' });
      if (p.t === 'mc') {
        p.o.forEach((o, i) => card.append(h('button', { class: 'opt', text: 'ABCD'[i] + '. ' + o, onclick: ev => { if (got[p.n] != null) return; got[p.n] = i === p.a ? 1 : 0; ev.target.classList.add(i === p.a ? 'ok' : 'bad'); fb.textContent = (i === p.a ? 'Correct. ' : 'Not quite: the answer is ' + 'ABCD'[p.a] + '. ') + p.g[0]; upd(); } })));
      } else {
        const ta = h('textarea', { rows: p.t === 'term' ? 1 : 3, placeholder: 'Your answer', 'aria-label': 'Your answer to ' + p.n });
        const guide = h('div'); card.append(ta, h('button', { text: 'Show marking guideline', onclick: ev => {
          ev.target.disabled = true; guide.append(h('b', { text: p.t === 'term' ? 'Answer: ' + p.g[0] : 'Marking guideline (tick each point you made' + (p.m < p.g.length ? '; any ' + p.m + ' score' : '') + '):' }));
          const boxes = [];
          const recount = () => { got[p.n] = Math.min(p.m, boxes.filter(b => b.checked).length); upd(); };
          if (p.t === 'term') { const b = h('input', { type: 'checkbox', 'aria-label': 'I got this right', onchange: recount }); boxes.push(b); guide.append(h('label', { class: 'chk' }, b, ' I got this right')); }
          else { const ul = h('ul'); for (const g of p.g) { const b = h('input', { type: 'checkbox', onchange: recount }); boxes.push(b); ul.append(h('li', {}, h('label', { class: 'chk' }, b, ' ' + g))); } guide.append(ul); }
          got[p.n] = 0; upd();
        } }), guide);
      }
      card.append(fb); box.append(card);
    }
    box.append(tick); tick.textContent = 'Marks so far: 0 of ' + total;
  }

  // ---------- Build a timed paper (about one minute per mark, as in the NSC) ----------
  function paperView(box, qs, back) {
    const total = qs.reduce((a, q) => a + q.parts.reduce((b, x) => b + x.m, 0), 0); let left = total * 60;
    const clock = h('p', { role: 'timer', 'aria-live': 'off', class: 'hint' });
    const fmt = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
    const tick = setInterval(() => { if (!document.body.contains(clock)) return clearInterval(tick); left = Math.max(0, left - 1); clock.textContent = left ? 'Time left: ' + fmt(left) : 'Time is up. Finish the question you are on, then compare with the guidelines.'; }, 1000);
    box.replaceChildren(h('button', { text: '← Stop and go back', onclick: () => { clearInterval(tick); back(); } }), h('h3', { text: 'Your paper: ' + qs.length + ' questions, ' + total + ' marks' }), clock);
    clock.textContent = 'Time left: ' + fmt(left);
    qs.forEach(q => { const sub = h('div', { class: 'card' }); box.append(sub); examView(sub, q, () => {}); sub.firstChild.remove(); });
  }
  function paperCard(box, back, from) {
    const n = h('input', { type: 'number', min: 5, max: 150, value: 30, 'aria-label': 'Marks for the paper' });
    return h('div', { class: 'card' }, h('b', { text: 'Build a timed paper' }), h('br'), h('label', {}, 'Marks: ', n), ' ', h('button', { text: 'Start', onclick: () => {
      const want = Math.max(5, +n.value || 30), pool = from().slice().sort(() => Math.random() - 0.5), pick = []; let sum = 0;
      for (const q of pool) { const m = q.parts.reduce((a, x) => a + x.m, 0); if (sum + m <= want) { pick.push(q); sum += m; } }
      if (!pick.length) return; paperView(box, pick, back);
    } }), h('p', { class: 'hint', text: 'Random questions up to that many marks. About one minute per mark, like the real paper.' }));
  }

  function summary(box) {
    const p = load(), rows = window.GL_LESSONS.filter(l => p[l.id]).concat((window.GL_NSC || []).filter(q => p['nsc:' + q.id]).map(q => ({ id: 'nsc:' + q.id, title: 'Exam practice: ' + q.title })));
    box.replaceChildren(h('h3', { text: 'My progress' }));
    if (!rows.length) { box.append(h('p', { text: 'No quizzes completed yet. Pick a lesson and answer the questions.' })); }
    else { const t = h('table'); t.append(h('tr', {}, h('th', { text: 'Lesson' }), h('th', { text: 'Score' }), h('th', { text: 'Date' }))); for (const l of rows) t.append(h('tr', {}, h('td', { text: l.title }), h('td', { text: p[l.id].right + ' / ' + p[l.id].of }), h('td', { text: p[l.id].when }))); box.append(t); }
    const name = h('input', { type: 'text', placeholder: 'Student name or ID (optional)', 'aria-label': 'Student name' });
    box.append(h('p', {}, name), h('button', { text: 'Export results (CSV)', onclick: () => download('genome-lab-results.csv', 'student,lesson,right,of,date\n' + rows.map(l => [JSON.stringify(name.value), JSON.stringify(l.title), p[l.id].right, p[l.id].of, p[l.id].when].join(',')).join('\n') + '\n', 'text/csv') }),
      h('button', { text: 'Export results (JSON)', onclick: () => download('genome-lab-results.json', JSON.stringify({ student: name.value, results: p }, null, 1), 'application/json') }),
      h('button', { text: 'Reset progress on this device', onclick: () => { if (confirm('Clear all saved quiz scores on this device?')) { save({}); summary(box); } } }),
      h('p', { class: 'hint', text: 'Results stay on this device. Teachers can collect the exported files from students and join them in a spreadsheet.' }));
  }

  window.setupLearn = function () {
    const pane = $('learn-body'); if (!pane) return;
    const sel = h('select', { id: 'learn-syl', 'aria-label': 'Syllabus' }); for (const [v, t] of SYL) sel.append(new Option(t, v));
    const fromCourse = c => !c ? '' : c.s === 'egcse' ? 'EGCSE' : c.s === 'ieb' ? 'IEB' : +c.g >= 10 ? 'CAPS' : +c.g >= 7 ? 'CAPS-SP' : 'CAPS-IP';
    try { sel.value = localStorage.getItem('gl-syl') || fromCourse(window.GSS_COURSE && GSS_COURSE.get()); } catch (e) { }
    if (window.GSS_COURSE) GSS_COURSE.on(c => { if (c) { sel.value = fromCourse(c); mine.checked = true; home(); } });
    const list = h('div'), exam = h('div'), prog = h('div'), mine = h('input', { type: 'checkbox', id: 'learn-mine' }); mine.checked = true;
    const course = () => window.GSS_COURSE && GSS_COURSE.get(), topicNames = l => window.GSS_COURSE ? GSS_COURSE.topicsOf(l.topicLab || l.lab) : [];
    const mineLabel = h('label', { class: 'chk' }, mine, ' Only my grade');
    const examPool = () => { const c = course(); return (window.GL_NSC || []).filter(q => !(mine.checked && c && c.s !== 'egcse' && +c.g >= 10) || q.grade === c.g); };
    const examList = () => { const p = load(); exam.replaceChildren(h('h3', { text: 'Exam practice (NSC style, Grades 10 to 12 Life Sciences)' }), h('p', { class: 'hint', text: 'Questions with marks and a marking guideline, written fresh for Genome Lab (not past papers). Answer, then compare with the guideline and tick the points you earned.' })); exam.append(paperCard(exam, examList, examPool)); for (const q of examPool()) { const m = q.parts.reduce((a, x) => a + x.m, 0); exam.append(h('div', { class: 'card' }, h('b', { text: q.title }), ' ', h('span', { class: 'hint', text: 'Grade ' + q.grade + ' \u00b7 ' + q.topic + ' \u00b7 ' + m + ' marks' + (p['nsc:' + q.id] ? ' \u00b7 last ' + p['nsc:' + q.id].right + '/' + p['nsc:' + q.id].of : '') }), h('br'), h('button', { text: 'Practise', onclick: () => { list.hidden = true; prog.hidden = true; const box = h('div'); exam.replaceChildren(box); examView(box, q, () => { list.hidden = false; prog.hidden = false; home(); }); } }))); } };
    const home = () => {
      const p = load(); list.replaceChildren(); try { localStorage.setItem('gl-syl', sel.value); } catch (e) { }
      mineLabel.hidden = !course(); const only = mine.checked && !!course(), ls = window.GL_LESSONS.filter(l => only ? topicNames(l).length : !sel.value || tagOf(l));
      list.append(h('p', { class: 'hint', text: ls.length + ' lessons' + (only ? ' for your grade' : sel.value ? ' linked to ' + sel.options[sel.selectedIndex].text : '') + '. Links are at topic level; always check your own syllabus document.' }));
      for (const l of ls) list.append(h('div', { class: 'card' }, h('b', { text: l.title }), ' ', h('span', { class: 'hint', text: l.min + ' min' + (topicNames(l).length ? ' · ' + GSS_COURSE.gradeName(course().g) + ': ' + topicNames(l).join(', ') : sel.value && tagOf(l) ? ' · ' + sel.value + ' ' + tagOf(l) : '') + (p[l.id] ? ' · score ' + p[l.id].right + '/' + p[l.id].of : '') }), h('br'), h('button', { text: p[l.id] ? 'Review' : 'Start', onclick: () => lessonView(list, l, home) })));
      examList();
      summary(prog);
    };
    sel.onchange = () => { mine.checked = false; home(); }; mine.onchange = home; pane.replaceChildren(h('label', {}, h('span', { text: 'My syllabus' }), h('br'), sel), mineLabel, list, exam, prog); home();
  };
})();
