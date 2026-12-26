// More teaching labs: karyotypes, Variant-to-Fix, pharmacogenomics concept cards, counselling cases.
// Registered through window.GL_EXTRA_LABS (merged by setupLabs in labs.js). Concept and teaching only: no medical advice.
(function () {
  const { h, field, val, num, setv, canvas, table, note, out, say, fail, button, $ } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const section = (title, ...k) => h('div', { class: 'labsec' }, h('h3', { text: title }), ...k);
  const inv = (c, a) => window.__TAURI__ ? window.__TAURI__.core.invoke(c, a) : Promise.reject('desktop');

  // ---------- Karyotype ----------
  // Approximate chromosome lengths in megabases (GRCh38) for drawing sizes.
  const MB = [248, 242, 198, 190, 181, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51];
  const X_MB = 156, Y_MB = 57;
  const KARY = {
    f: { name: 'Typical female', code: '46,XX', extra: {}, sex: 'XX', txt: 'Two copies of every chromosome, including two X chromosomes.' },
    m: { name: 'Typical male', code: '46,XY', extra: {}, sex: 'XY', txt: 'Two copies of every autosome, one X and one Y.' },
    d: { name: 'Trisomy 21 (Down syndrome)', code: '47,XX,+21', extra: { 21: 3 }, sex: 'XX', txt: 'Three copies of chromosome 21. Roughly 1 baby in 700 is born with Down syndrome; the chance rises with the age of the mother. People with Down syndrome have a wide range of abilities and need support that varies from person to person.' },
    e: { name: 'Trisomy 18 (Edwards syndrome)', code: '47,XX,+18', extra: { 18: 3 }, sex: 'XX', txt: 'Three copies of chromosome 18. It is much rarer than Down syndrome (roughly 1 in 5,000 births) and usually causes serious health problems.' },
    p: { name: 'Trisomy 13 (Patau syndrome)', code: '47,XX,+13', extra: { 13: 3 }, sex: 'XX', txt: 'Three copies of chromosome 13. It is rare (roughly 1 in 10,000 births) and usually causes serious health problems.' },
    t: { name: 'Turner syndrome', code: '45,X', extra: {}, sex: 'X', txt: 'Only one X chromosome and no second sex chromosome. Roughly 1 in 2,000 to 2,500 girls is born with Turner syndrome. Many have short height and need medical follow-up; most live full lives.' },
    k: { name: 'Klinefelter syndrome', code: '47,XXY', extra: {}, sex: 'XXY', txt: 'Two X chromosomes and a Y. Roughly 1 in 500 to 1,000 boys is born with it; many are never diagnosed. Support and treatment can help with growth, learning and fertility.' },
  };
  lab('karyotype', 'Karyotype: counting chromosomes', 'EGCSE 2.2-2.3; IGCSE 17; IB D3.1; AP 5; CAPS Gr 12; nursing and genetics courses', body => {
    body.append(h('p', {}, 'A karyotype is a picture of all the chromosomes in one cell, sorted by size. Count them: a typical person has 46 (23 pairs). Too many or too few copies usually come from nondisjunction, when chromosomes fail to separate during meiosis (see the Cell division lab). Sizes are approximate; these are teaching pictures, not real patient data.'),
      h('div', { class: 'row' }, field('k-pick', 'Karyotype', 'select', 'f', { options: Object.entries(KARY).map(([k, v]) => [k, v.name]) }), button('Show', draw)));
    const cv = canvas('k-chart', 700, 330, 'Chromosomes sorted by size'); const o = out(); body.append(cv, o);
    function draw() {
      const k = KARY[val('k-pick')]; const x = GLH.prep(cv); const items = [];
      MB.forEach((mb, i) => { const n = k.extra[i + 1] || 2; for (let c = 0; c < n; c++) items.push({ lab: String(i + 1), mb, col: n === 3 && c === 2 ? '#d4493f' : '#0053d6' }); });
      for (const s of k.sex) items.push({ lab: s, mb: s === 'X' ? X_MB : Y_MB, col: '#1a9850' });
      const W = cv.width - 20, step = W / items.length; const scale = 200 / 248;
      items.forEach((c, i) => { const px = 10 + i * step + step / 2, hgt = c.mb * scale; x.fillStyle = c.col; x.fillRect(px - 3, 20, 6, hgt); x.fillStyle = '#444'; x.font = '9px sans-serif'; x.textAlign = 'center'; const n = items.filter(q => q.lab === c.lab).length; if (i === 0 || items[i - 1].lab !== c.lab) x.fillText(c.lab, px + (n - 1) * step / 2, 20 + hgt + 12); });
      x.fillStyle = '#222'; x.font = '14px sans-serif'; x.textAlign = 'left'; x.fillText(items.length + ' chromosomes (' + k.code + ')', 12, cv.height - 14);
      cv.setAttribute('aria-label', 'Karyotype ' + k.code + ' with ' + items.length + ' chromosomes. ' + k.txt);
      o.replaceChildren(); say(o, k.name + ': ' + k.code + '. ' + items.length + ' chromosomes. ' + k.txt); o.append(note('Red marks the extra chromosome. Numbers are approximate and vary between studies. Genome Lab gives information, not diagnosis.'));
    }
    $('k-pick').onchange = draw; draw();
  });

  // ---------- Variant to Fix ----------
  const FIXES = [
    { id: 'hbb', gene: 'HBB', label: 'HBB sickle-cell change (E6V)', pos: 19, base: 'T', txt: 'One letter changes glutamic acid to valine at position 6 of beta-globin (the traditional numbering, which does not count the first Met; it is the 7th amino acid of the sequence). People with two copies have sickle cell disease; one copy (carrier) can protect against severe malaria.' },
    { id: 'kras', gene: 'KRAS', label: 'KRAS G12D (cancer hotspot)', hot: 'KRAS G12D', txt: 'A commonly reported change in several cancers; it keeps the KRAS switch protein “on”.' },
    { id: 'tp53', gene: 'TP53', label: 'TP53 R175H (cancer hotspot)', hot: 'TP53 R175H', txt: 'A classic hotspot in the tumour suppressor TP53.' },
  ];
  lab('fix', 'Variant to Fix: what if the letter were corrected?', 'EGCSE 3.1-3.2, 2.6; IGCSE 17, 21; IB D1.3; AP 6; A level', body => {
    body.append(h('p', {}, 'Pick a well-known change. See the protein before, with the change, and “what if” the letter were corrected. This is a thought experiment about how gene editing could work in principle; it is not a protocol and no editing instructions are given. Real treatments need years of safety testing.'),
      h('div', { class: 'row' }, field('f-pick', 'Variant', 'select', 'hbb', { options: FIXES.map(f => [f.id, f.label]) }), button('Compare', run)));
    const o = out(); body.append(o);
    async function run() {
      o.replaceChildren(); const f = FIXES.find(x => x.id === val('f-pick'));
      try {
        const genes = await inv('list_genes'); const g = genes.find(x => x.symbol === f.gene); let pos = f.pos, base = f.base;
        if (f.hot) { const hs = await inv('list_hotspots'); const hh = hs.find(x => x.label.startsWith(f.hot)); if (!hh) throw 'This example needs the desktop app.'; pos = hh.pos; base = hh.base; }
        const mut = await inv('mutate_one', { cds: g.cds, pos, base });
        const cds2 = g.cds.slice(0, pos) + base + g.cds.slice(pos + 1);
        const fixed = await inv('mutate_one', { cds: cds2, pos, base: g.cds[pos] });
        const cell = (p, i) => h('span', { class: 'base ' + (p[i] !== g.protein[i] ? 'bad' : 'ok'), text: p[i] });
        const strip = p => h('div', { class: 'strand mono' }, ...[...p.slice(Math.max(0, (mut.residue || 1) - 6), (mut.residue || 1) + 5)].map((_, j) => cell(p, Math.max(0, (mut.residue || 1) - 6) + j)));
        o.append(h('p', { text: f.txt }), table(['', 'DNA letter at position ' + (pos + 1), 'Protein change'], [['Reference (typical)', g.cds[pos], 'none'], ['With the change', base, `${mut.kind}: ${mut.from || ''}${mut.residue || ''}${mut.to || ''}`], ['If corrected back', g.cds[pos], fixed.protein_after === g.protein ? 'protein matches the reference again' : 'differs']]),
          h('div', {}, h('b', { text: 'Reference ' }), strip(g.protein)), h('div', {}, h('b', { text: 'With change ' }), strip(mut.protein_after)), h('div', {}, h('b', { text: 'Corrected ' }), strip(fixed.protein_after)),
          note('Information only, not medical advice. Whether a variant causes disease depends on the whole gene, the person and the environment; see the Medicine tab for ClinVar labels when online.'));
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- Genome browser (chromosome map) ----------
  lab('browser', 'Genome map: where genes sit on the chromosomes', 'EGCSE 2.2; IGCSE 6; IB D1.1; AP 6; CAPS Gr 12; university genomics', body => {
    const G = window.GL_LOCI; if (!G) { body.append(h('p', { text: 'Map data is missing.' })); return; }
    const order = [...Array(22).keys()].map(i => String(i + 1)).concat(['X', 'Y']);
    body.append(h('p', {}, 'Real chromosome lengths and gene positions from the human reference genome (' + G.assembly + ', Ensembl). Dots mark the genes that are bundled in Genome Lab. Pick a chromosome to zoom in. Sizes are in megabases (Mb): 1 Mb is one million DNA letters.'));
    const cv = canvas('b-chart', 700, 440, 'Map of the 24 human chromosomes with bundled genes marked'); const sel = field('b-chr', 'Zoom to chromosome', 'select', '11', { options: order.map(c => [c, 'Chromosome ' + c]) }); const o = out();
    body.append(cv, sel, o); const maxLen = G.chromosomes['1']; const hit = [];
    function drawAll() {
      const x = GLH.prep(cv); x.font = '11px sans-serif'; x.textBaseline = 'middle'; const rowH = 17, left = 34, W = cv.width - left - 20;
      order.forEach((c, i) => { const y = 14 + i * rowH, len = G.chromosomes[c]; x.fillStyle = '#444'; x.textAlign = 'right'; x.fillText(c, left - 6, y); x.fillStyle = c === val('b-chr') ? '#e08a00' : '#9db7e8'; x.fillRect(left, y - 5, len / maxLen * W, 10);
        G.genes.filter(g => g.chr === c).forEach((g, k) => { const px = left + g.start / maxLen * W; x.fillStyle = '#d4493f'; x.beginPath(); x.arc(px, y, 4, 0, 7); x.fill(); x.fillStyle = '#222'; x.textAlign = 'left'; x.fillText(g.symbol, px + 6, y + (k % 2 ? 8 : -7)); }); });
      x.fillStyle = '#444'; x.textAlign = 'left'; x.fillText('0', left, cv.height - 8); x.textAlign = 'right'; x.fillText(Math.round(maxLen / 1e6) + ' Mb', left + W, cv.height - 8);
    }
    function zoom() {
      const c = val('b-chr'), len = G.chromosomes[c], gs = G.genes.filter(g => g.chr === c); drawAll(); o.replaceChildren();
      say(o, 'Chromosome ' + c + ' is about ' + (len / 1e6).toFixed(1) + ' Mb long.');
      if (!gs.length) return say(o, 'No bundled gene is on this chromosome. Any gene from any species can still be fetched from Ensembl in the Gene lab (online), and is saved for offline use.');
      o.append(table(['Gene', 'Start (Mb)', 'End (Mb)', 'Length (kb)', 'Strand'], gs.map(g => [g.symbol, (g.start / 1e6).toFixed(3), (g.end / 1e6).toFixed(3), ((g.end - g.start) / 1e3).toFixed(1), g.strand > 0 ? 'forward (+)' : 'reverse (−)'])),
        note('A gene’s protein-coding part (the CDS in the Gene lab) is only a small share of its length: most of a gene is introns, which are cut out. Positions are from ' + G.assembly + '. Credit: Ensembl.'));
      gs.forEach(g => o.append(button('Open ' + g.symbol + ' in the Gene lab', () => { const s = $('gene'); if (s) { s.value = g.symbol; s.onchange && s.onchange(); } showTab('lab'); })));
    }
    $('b-chr').onchange = zoom; zoom();
  });

  // ---------- Investigation planner (Paper 3/4 and SBA skills) ----------
  lab('planner', 'Investigation planner: from question to conclusion', 'EGCSE Paper 3/4; IGCSE 0610 Paper 5/6; CAPS practical tasks; A level 9700 Paper 3/5; IB internal assessment', body => {
    const KEY = 'gl-plan';
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
    const A = (id, label, v, rows) => field(id, label, 'area', saved[id] != null ? saved[id] : v, { rows: rows || 2 });
    body.append(h('p', {}, 'Plan a fair test the way exam practical papers ask. Fill each box, enter your results, and the planner finds the mean of repeated readings and draws the graph. Your plan is saved on this device only.'),
      A('pl-q', 'Question we are investigating', ''), A('pl-h', 'Hypothesis (a prediction with a reason)', ''), field('pl-iv', 'Independent variable (what you change)', 'text', saved['pl-iv'] || '', { size: 30 }), field('pl-dv', 'Dependent variable (what you measure, with units)', 'text', saved['pl-dv'] || '', { size: 30 }),
      A('pl-cv', 'Variables to keep the same (control variables)', '', 3), A('pl-m', 'Method: numbered steps, equipment, how many repeats', '', 4), A('pl-s', 'Safety and ethics', '', 2));
    const rows = h('table', { class: 't' }); body.append(h('h3', { text: 'Results table' }), rows);
    const addRow = (v) => { const r = rows.insertRow(); for (let i = 0; i < 4; i++) r.append(h('td', {}, h('input', { size: 7, value: v && v[i] != null ? v[i] : '', 'aria-label': i ? 'Reading ' + i : 'Value of the independent variable' }))); };
    const head = () => { rows.replaceChildren(h('tr', {}, ...['Independent variable', 'Reading 1', 'Reading 2', 'Reading 3'].map(t => h('th', { text: t })))); };
    head(); (saved.rows && saved.rows.length ? saved.rows : [[], [], [], []]).forEach(addRow);
    const cv = canvas('pl-chart', 600, 240, 'Bar chart of the mean result for each value of the independent variable'); const o = out();
    function data() { return [...rows.rows].slice(1).map(r => [...r.querySelectorAll('input')].map(i => i.value.trim())); }
    function persist() { const st = { rows: data() }; for (const id of ['pl-q', 'pl-h', 'pl-iv', 'pl-dv', 'pl-cv', 'pl-m', 'pl-s', 'pl-c']) if ($(id)) st[id] = val(id); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } return st; }
    function analyse() {
      persist(); o.replaceChildren(); const pts = data().filter(r => r[0]).map(r => { const nums = r.slice(1).filter(x => x !== '').map(Number).filter(x => !isNaN(x)); const m = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : NaN; return { x: r[0], n: nums.length, m, range: nums.length ? Math.max(...nums) - Math.min(...nums) : NaN }; }).filter(p => !isNaN(p.m));
      if (!pts.length) return say(o, 'Enter a value for the independent variable and at least one reading.');
      const x = GLH.prep(cv), top = Math.max(...pts.map(p => p.m), 0), W = cv.width - 70, bw = W / pts.length; x.font = '12px sans-serif';
      pts.forEach((p, i) => { const hgt = top ? p.m / top * 170 : 0, px = 50 + i * bw + bw * 0.15; x.fillStyle = '#0053d6'; x.fillRect(px, 200 - hgt, bw * 0.7, hgt); x.fillStyle = '#222'; x.textAlign = 'center'; x.fillText(p.x, px + bw * 0.35, 218); x.fillText(p.m.toFixed(2), px + bw * 0.35, 195 - hgt); });
      x.textAlign = 'left'; x.fillText(val('pl-dv') || 'Mean result', 4, 14); x.fillText(val('pl-iv') || 'Independent variable', 50, 236);
      o.append(table(['Independent variable', 'Readings used', 'Mean', 'Range (max − min)'], pts.map(p => [p.x, p.n, p.m.toFixed(2), p.range.toFixed(2)])));
      const check = []; if (!val('pl-cv').trim()) check.push('List the variables you will keep the same.'); if (pts.some(p => p.n < 3)) check.push('Some values have fewer than three readings: repeat to improve reliability.'); if (pts.length < 5) check.push('Five or more values of the independent variable make a pattern easier to see.'); if (pts.some(p => p.range > p.m * 0.3)) check.push('Some repeats differ a lot: look for a source of error.');
      o.append(h('h4', { text: 'Fair-test checks' }), check.length ? h('ul', {}, check.map(c => h('li', { text: c }))) : say(o, 'Your table passes the simple checks above.'));
    }
    body.append(button('Add a row', () => addRow()), button('Find means and draw the graph', analyse), cv, o,
      h('h3', { text: 'Conclusion' }), A('pl-c', 'Describe the pattern (use numbers), say whether it supports your hypothesis, explain with biology, and suggest one improvement', '', 5),
      button('Save plan on this device', () => { persist(); say(o, 'Saved.'); }),
      button('Download as a text file', () => { const st = persist(); const t = ['Question: ' + st['pl-q'], 'Hypothesis: ' + st['pl-h'], 'Independent variable: ' + st['pl-iv'], 'Dependent variable: ' + st['pl-dv'], 'Controls: ' + st['pl-cv'], 'Method: ' + st['pl-m'], 'Safety and ethics: ' + st['pl-s'], 'Results (IV, readings): ' + st.rows.map(r => r.join(', ')).join(' | '), 'Conclusion: ' + (st['pl-c'] || '')].join('\n\n'); const a = h('a', { href: URL.createObjectURL(new Blob([t], { type: 'text/plain' })), download: 'investigation.txt' }); document.body.append(a); a.click(); a.remove(); }),
      note('Use your own results. Do not invent data. Mark schemes reward: a clear variable, fair control, repeats, a correct table with units, a labelled graph and a conclusion that uses the numbers.'));
  });

  // ---------- Pharmacogenomics ----------
  const PGX = [
    ['CYP2C19', 'clopidogrel (blood thinner)', 'Some people make less of the active form because the enzyme works slowly, so the drug may work less well.', 'Guideline-level (CPIC/DPWG)'],
    ['CYP2D6', 'codeine (pain relief)', 'The enzyme turns codeine into morphine. Very fast or very slow versions can cause too much or too little effect; a safety issue especially for children and breastfeeding.', 'Guideline-level (CPIC/DPWG)'],
    ['TPMT and NUDT15', 'thiopurines (azathioprine, mercaptopurine)', 'Low enzyme activity lets the drug build up, raising the risk of serious blood-cell suppression.', 'Guideline-level (CPIC/DPWG)'],
    ['HLA-B*57:01', 'abacavir (HIV medicine)', 'People who carry this immune gene variant can have a severe allergic reaction; testing before starting is standard in many countries.', 'Guideline-level (CPIC/DPWG)'],
    ['HLA-B*15:02', 'carbamazepine (epilepsy medicine)', 'In some ancestries the variant is linked to rare, severe skin reactions.', 'Guideline-level (CPIC/DPWG)'],
    ['G6PD', 'primaquine, dapsone and some other medicines', 'Low G6PD (common in parts of Africa, linked to malaria protection) can make red blood cells break down with certain drugs.', 'Guideline-level for several drugs; testing practice varies'],
    ['CYP2B6', 'efavirenz (HIV medicine)', 'Slow-metaboliser versions are common in some African populations and lead to higher drug levels and more side effects.', 'Guideline-level (CPIC)'],
    ['DPYD', 'fluorouracil and capecitabine (cancer medicines)', 'Reduced enzyme activity can cause severe toxicity.', 'Guideline-level (CPIC/DPWG)'],
    ['SLCO1B1', 'simvastatin (cholesterol medicine)', 'A transporter variant raises drug levels in muscle and the chance of muscle pain.', 'Guideline-level (CPIC)'],
    ['NAT2', 'isoniazid (tuberculosis medicine)', 'Slow and fast “acetylator” types handle the drug at different speeds. Researched and discussed; not routine testing in most places.', 'Research and reviews'],
  ];
  lab('pgx', 'Pharmacogenomics: why one medicine can affect people differently', 'IB D3; AP 6; nursing, pharmacy and genetics courses', body => {
    body.append(h('p', {}, 'Genes that make drug-handling enzymes, transporters or immune markers can change how a person responds to a medicine. These cards explain the idea only. They give no doses and no advice: never change a medicine without a pharmacist or doctor.'),
      table(['Gene', 'Medicine', 'The idea', 'Evidence level'], PGX.map(r => r)),
      note('Evidence labels follow the public CPIC and DPWG guideline programmes at the time of writing; check their sites for the current text. Genome Lab never analyses a real person’s DNA.'));
  });

  // ---------- Counselling cases ----------
  const CASES = [
    { t: 'Case 1: two healthy parents, one child with cystic fibrosis', story: 'Mr and Mrs N (fictional) are both healthy. Their first child has cystic fibrosis (autosomal recessive). They are planning another baby.', qs: [['What are the parents’ genotypes?', 'Both are carriers (Cc).'], ['What is the chance that each new baby has cystic fibrosis?', '1 in 4 (25%). Each baby also has a 1 in 2 chance of being a carrier like the parents.'], ['If the next baby is born healthy, what is the chance that baby is a carrier?', '2 in 3: of the unaffected outcomes (1 CC : 2 Cc), two are carriers.']], ethics: 'The family decides what to do with the information. A counsellor explains options and does not tell them what to choose.', lab: ['inherit', 'Open the Inheritance tab'] },
    { t: 'Case 2: sickle cell trait in a couple', story: 'Two people (fictional) learn that each has sickle cell trait (one copy of the sickle allele).', qs: [['What is the chance that a child has sickle cell disease?', '1 in 4 (25%).'], ['Why might the sickle allele stay common in places with malaria?', 'One copy can protect against severe malaria, so carriers survive better there (heterozygote advantage). See the Selection lab.']], ethics: 'Carrier status is private. Sharing it with relatives is the person’s choice.', lab: ['selection', 'Open the Selection lab'] },
    { t: 'Case 3: haemophilia in a family (X-linked)', story: 'A mother (fictional) is a carrier of haemophilia A (X-linked recessive); the father is unaffected.', qs: [['What is the chance a son is affected?', '1 in 2 (50%).'], ['What is the chance a daughter is a carrier?', '1 in 2 (50%). A daughter is rarely affected here because she also gets her father’s healthy X.'], ['Can the father pass it to a son?', 'No. A son gets his father’s Y, not his X.']], ethics: 'Many X-linked conditions have good treatments; support groups and early care make a large difference.', lab: ['pedigree', 'Open the Pedigree lab'] },
    { t: 'Case 4: an adult-onset dominant condition', story: 'A person (fictional) has a parent with an adult-onset autosomal dominant condition and wonders whether to have a predictive test.', qs: [['What is the chance the person inherited the allele, before any test?', '1 in 2 (50%).'], ['Name two things to think about before deciding to test.', 'For example: whether there is treatment or prevention, how the result might affect feelings, family, insurance or work, and whether to learn the result at all.']], ethics: 'Choosing not to be tested is a valid choice. Counselling comes before and after any test.', lab: ['pedigree', 'Open the Pedigree lab'] },
    { t: 'Case 5: Down syndrome and chance', story: 'A couple (fictional) ask why Down syndrome happens and whether it “runs in families”.', qs: [['What usually causes it?', 'Nondisjunction in meiosis, so the baby has three copies of chromosome 21.'], ['Does having one child with Down syndrome mean the parents did something wrong?', 'No. Nondisjunction is usually a chance event, and the chance of it rises with the mother’s age.']], ethics: 'People with Down syndrome are individuals with strengths and needs; language should be respectful.', lab: ['karyotype', 'Open the Karyotype lab'] },
  ];
  lab('cases', 'Counselling cases: families, chances and choices', 'IB D3; AP 5; nursing, health sciences and genetics courses', body => {
    body.append(h('p', {}, 'Fictional families for practice. Try each question, then reveal the answer. Genetic counselling gives information and support; it does not tell people what to decide.'));
    CASES.forEach(c => {
      const box = section(c.t, h('p', { text: c.story }));
      c.qs.forEach(([q, a]) => { const ans = h('div', { class: 'note', hidden: true, text: a }); box.append(h('div', {}, h('b', { text: q + ' ' }), button('Show answer', () => { ans.hidden = !ans.hidden; }), ans)); });
      box.append(note('Think about: ' + c.ethics), button(c.lab[1], () => { if (c.lab[0] === 'inherit') showTab('inherit'); else window.openLab(c.lab[0]); }));
      body.append(box);
    });
    body.append(note('Made-up families. Not medical advice.'));
  });
})();

// Cross lab -> Pedigree lab shortcut.
window.addEventListener('DOMContentLoaded', () => {
  const pane = document.getElementById('pane-inherit'); if (!pane) return;
  const b = GLH.h('button', { type: 'button', text: 'Draw a family tree in the Pedigree lab', onclick: () => window.openLab('pedigree') });
  pane.append(GLH.h('p', {}, b));
});
