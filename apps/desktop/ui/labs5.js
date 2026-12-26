// L4 population scenarios, L5 medicine concepts, G5 organisms, G2/R4 content packs, G3 region finder, P3 challenges, P1 age bands, P4 read aloud.
(function () {
  const { h, field, num, canvas, lineChart, table, note, out, button, $ } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };
  const rng = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

  // ---------- G2 / R4: checksummed content packs (declarative only: no code from a pack is ever run) ----------
  async function sha256(text) { if (!(window.crypto && crypto.subtle)) return null; const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  async function readPack(pack) {
    if (!pack || pack.format !== 1 || !Array.isArray(pack.sections)) throw new Error('This is not a Genome Lab content pack (format 1).');
    const data = {}; let checked = true;
    for (const s of pack.sections) { const d = await sha256(s.text); if (d === null) checked = false; else if (d !== s.sha256) throw new Error('Checksum mismatch in section "' + s.name + '": the file is damaged or was changed.'); data[s.name] = JSON.parse(s.text); }
    return { name: pack.name || 'pack', version: pack.version || '?', verified: checked, data };
  }
  window.GL_PACKS = { readPack, sha256 };
  const installed = () => store('gl-packs') || [];
  const bundled = async name => readPack(await (await fetch('pack-' + name + '.json')).json());

  lab('packs', 'Content packs and plugins: add your own lessons', 'teachers, researchers and contributors', body => {
    body.append(h('p', {}, 'A content pack is one file with sections that are each checked with a SHA-256 fingerprint, so a damaged file is refused. A pack can add reading labs (headings and text) and nothing else: a pack never runs code. Build one with scripts/make_content_pack.mjs; docs/example-pack.json is a small example.'));
    const o = out(), f = h('input', { type: 'file', accept: '.json', 'aria-label': 'Open a content pack file' }), list = h('div');
    const draw = () => { const ps = installed(); list.replaceChildren(ps.length ? table(['Pack', 'Version', 'Reading labs', ''], ps.map((p, i) => [p.name, p.version, ((p.data.labs || {}).labs || []).length, button('Remove', () => { ps.splice(i, 1); store('gl-packs', ps); draw(); })])) : note('No packs installed on this device.'), ...ps.flatMap(p => ((p.data.labs || {}).labs || []).map(l => h('section', {}, h('h3', { text: l.title }), h('small', { text: 'Syllabus links: ' + (l.syl || '') }), ...(l.cards || []).map(c => h('p', {}, h('b', { text: c[0] + ': ' }), c[1])))))); };
    f.onchange = async () => { try { const p = await readPack(JSON.parse(await f.files[0].text())); const ps = installed().filter(x => x.name !== p.name); ps.push(p); store('gl-packs', ps); o.textContent = 'Installed ' + p.name + ' ' + p.version + (p.verified ? ' (checksums verified).' : ' (this browser cannot check checksums here).'); draw(); } catch (e) { o.textContent = String(e.message || e); } };
    body.append(h('label', {}, 'Install a pack ', f), o, list); draw();
  });

  // ---------- G5: organism packs ----------
  lab('organisms', 'Organism packs: crops, livestock, microbes, viruses and parasites', 'EGCSE 2.2; IGCSE 6 and 14; IB D1.1 and B3.1; AP 6; CAPS Gr 12; agriculture and public health', body => {
    body.append(h('p', {}, 'How big is a genome, and how many genes does it have? Compare crops, farm animals, microbes, viruses and parasites. Size does not predict complexity: wheat has about five times more DNA than a human and a virus can fit in a few thousand letters.'));
    const o = out(), cv = canvas('og-cv', 700, 360, 'Genome size against number of genes, one dot per organism'), sel = h('select', { 'aria-label': 'Group' }), tbl = h('div');
    body.append(h('label', {}, 'Group ', sel), cv, o, tbl);
    bundled('organisms').then(P => {
      const D = P.data.organisms, COL = { Crops: GLH.C.green, Livestock: GLH.C.orange, Microbes: GLH.C.blue, Viruses: GLH.C.red, Parasites: GLH.C.purple };
      ['All', ...Object.keys(COL)].forEach(g => sel.append(new Option(g, g)));
      const draw = () => {
        const rows = D.organisms.filter(r => sel.value === 'All' || r.group === sel.value), x = GLH.prep(cv), W = cv.width, H = cv.height, l = 70, b = H - 34, t = 14, r = W - 30;
        const lx = v => l + (Math.log10(v) + 3) / 7.4 * (r - l), ly = v => b - (Math.log10(v) - 0.7) / 5.2 * (b - t); // genome Mb 0.001..10,000 ; genes 5..1e5
        x.strokeStyle = '#999'; x.strokeRect(l, t, r - l, b - t); x.fillStyle = '#444';
        window.KIT.ticks(x, [-3, -2, -1, 0, 1, 2, 3, 4].map(e => [String(10 ** e), lx(10 ** e)]), b + 14);
        for (let e = 1; e <= 5; e++) { x.textAlign = 'right'; x.fillText((10 ** e).toLocaleString('en'), l - 6, ly(10 ** e) + 4); x.textAlign = 'left'; }
        x.fillText('Genome size (millions of letters, log scale)', l, H - 4); x.save(); x.translate(12, t + 130); x.rotate(-Math.PI / 2); x.fillText('Genes (log scale)', 0, 0); x.restore();
        rows.forEach(q => { x.fillStyle = COL[q.group]; x.beginPath(); x.arc(lx(q.genome_mb), ly(q.genes), 6, 0, 7); x.fill(); });
        let k = 0; Object.entries(COL).forEach(([g, c]) => { x.fillStyle = c; x.fillRect(l + 8, t + 6 + k * 15, 10, 10); x.fillStyle = '#222'; x.fillText(g, l + 24, t + 15 + k * 15); k++; });
        tbl.replaceChildren(table(['Organism', 'Chromosomes', 'Genome (Mb)', 'Genes (about)', 'What is interesting', 'Record'], rows.map(q => [q.name, q.chromosomes, q.genome_mb, q.genes.toLocaleString(), q.note, h('a', { href: q.link, target: '_blank', rel: 'noopener', text: 'NCBI' })])));
      };
      sel.onchange = draw; draw(); o.append(note(D.intro + ' Pack ' + P.name + ' ' + P.version + (P.verified ? ', checksum verified.' : '.')));
    }).catch(e => { o.textContent = 'The organism pack could not be loaded: ' + e; });
  });

  // ---------- G3: region finder using the bundled gene library ----------
  lab('region', 'Region finder: which genes lie in this stretch of a chromosome?', 'IB D1.1; AP 6; CAPS Gr 12; university genomics', body => {
    body.append(h('p', {}, 'Type a human region such as 11:5,200,000-5,300,000 (GRCh38) to see which of the 376 library genes overlap it. A real genome has many more genes than the library holds, so an empty answer means "no library gene here", not "no gene here".'));
    const inp = h('input', { type: 'text', value: '11:5,200,000-5,300,000', size: 30, 'aria-label': 'Region' }), o = out(), cv = canvas('rg-cv', 700, 90, 'Genes in the region');
    const getGenes = () => window.__TAURI__ ? window.__TAURI__.core.invoke('list_genes') : fetch('genes.json').then(r => r.json()).then(j => j.genes);
    const go = async () => {
      o.replaceChildren(); const m = inp.value.replace(/[,\s]/g, '').match(/^(?:chr)?([0-9]{1,2}|X|Y|MT?):(\d+)-(\d+)$/i); if (!m) { o.textContent = 'Use the form 11:5200000-5300000.'; return; }
      const chr = m[1].toUpperCase(), a = +m[2], b = +m[3]; if (b <= a) { o.textContent = 'The end must be after the start.'; return; }
      const gs = (await getGenes().catch(() => [])).filter(g => g.start && String(g.chromosome).toUpperCase() === chr && g.end >= a && g.start <= b).sort((p, q) => p.start - q.start), x = GLH.prep(cv), W = cv.width;
      x.fillStyle = '#ccd'; x.fillRect(20, 44, W - 40, 3); gs.forEach((g, i) => { const s = 20 + Math.max(0, (g.start - a) / (b - a)) * (W - 40), e = 20 + Math.min(1, (g.end - a) / (b - a)) * (W - 40); x.fillStyle = GLH.C.blue; x.fillRect(s, 36, Math.max(2, e - s), 18); x.fillStyle = '#222'; x.fillText(g.symbol, s, i % 2 ? 78 : 28); });
      o.append(h('div', { text: 'Chromosome ' + chr + ', ' + (b - a + 1).toLocaleString() + ' letters: ' + gs.length + ' library gene(s).' }), gs.length ? table(['Gene', 'Start', 'End', ''], gs.map(g => [g.symbol, g.start.toLocaleString(), g.end.toLocaleString(), button('Open in Gene lab', () => { try { showTab('gene'); $('gene').value = g.symbol; $('gene').onchange(); } catch (e) { } })])) : note('No library gene overlaps this region.'));
    };
    body.append(h('label', {}, 'Region ', inp), ' ', button('Show genes', go), cv, o); go();
  });

  // ---------- L4: more population scenarios ----------
  const POP = {
    moth: ['Peppered moth: dark form when soot darkens the trees', 2000, 0.01, 0.15, 0, 0, 80, 'The dark allele spreads fast when it hides moths from birds. (Teaching values chosen to show the shape.)'],
    clean: ['Peppered moth after clean air: light form favoured again', 2000, 0.9, -0.1, 0, 0, 80, 'When the trees lighten, selection runs the other way.'],
    lactase: ['Lactase persistence in a herding people', 1000, 0.01, 0.04, 0, 0, 300, 'A mild but steady advantage can still take hundreds of generations to spread.'],
    bottle: ['Bottleneck: a small surviving group (cheetah-like)', 12, 0.5, 0, 0, 0, 60, 'With few animals, drift alone fixes or loses alleles quickly.'],
    founder: ['Founder effect on a remote island', 30, 0.5, 0, 0, 0, 100, 'A founding group carries only a sample of the parent population’s alleles.'],
    migration: ['Island and mainland: gene flow keeps them alike', 400, 0.05, 0, 0.02, 0.8, 120, 'Even 2% migrants per generation pulls an island toward the mainland’s allele frequency.'],
    custom: ['Your own numbers', 500, 0.1, 0, 0, 0.5, 100, 'Set every value yourself.']
  };
  lab('popscenarios', 'Population scenarios: selection, drift, founders and migration', 'IB D4.3; AP 7; CAPS Gr 12 evolution; A-level; university population genetics', body => {
    body.append(h('p', {}, 'Six simulated populations (grey) and their average (thick line) follow one allele. Pick a real-world story or set your own numbers. This is a simple one-gene model: it shows direction and randomness, not exact history.'));
    const o = out(), cv = canvas('pp-cv', 700, 280, 'Allele frequency over generations');
    const sel = field('pp-pre', 'Scenario', 'select', 'moth', { options: Object.entries(POP).map(([k, v]) => [k, v[0]]) });
    const ids = [['pp-n', 'Population size (individuals)', 500, { min: 2, max: 5000, step: 1 }], ['pp-p', 'Starting allele frequency', 0.1, { min: 0, max: 1, step: 0.01 }], ['pp-s', 'Advantage of the allele (negative = disadvantage)', 0, { min: -0.5, max: 0.5, step: 0.01 }], ['pp-m', 'Migrants per generation (fraction)', 0, { min: 0, max: 0.5, step: 0.01 }], ['pp-pm', 'Allele frequency among migrants', 0.5, { min: 0, max: 1, step: 0.01 }], ['pp-g', 'Generations', 100, { min: 10, max: 500, step: 10 }]];
    body.append(h('div', { class: 'row' }, sel, ...ids.map(([i, l, v, op]) => field(i, l, 'number', v, op))), button('Run again with new luck', () => run(true)), cv, o);
    let seed = 7;
    function run(reseed) {
      if (reseed) seed += 11; const N = num('pp-n') | 0, p0 = num('pp-p'), s = num('pp-s'), m = num('pp-m'), pm = num('pp-pm'), G = num('pp-g') | 0, lines = [];
      for (let r = 0; r < 6; r++) { const R = rng(seed * 100 + r), ys = [p0]; let p = p0; for (let g = 0; g < G; g++) { p = (1 - m) * p + m * pm; const w = p * (1 + s) / (p * (1 + s) + (1 - p)); let k = 0; for (let i = 0; i < 2 * N; i++) if (R() < w) k++; p = k / (2 * N); ys.push(p); } lines.push(ys); }
      const avg = lines[0].map((_, i) => lines.reduce((a, l) => a + l[i], 0) / lines.length);
      lineChart(cv, [...lines.map(ys => ({ color: '#bbb', ys, width: 1 })), { name: 'average of the 6 runs', color: GLH.C.blue, ys: avg, width: 3 }], { ymin: 0, ymax: 1, xlabel: 'generations' });
      const fixed = lines.filter(l => l[G] >= 0.999).length, lost = lines.filter(l => l[G] <= 0.001).length;
      o.replaceChildren(h('div', { text: 'After ' + G + ' generations: ' + fixed + ' of 6 runs fixed the allele, ' + lost + ' lost it, average frequency ' + avg[G].toFixed(2) + '.' }), note(POP[sel.querySelector('select').value][7]));
    }
    const apply = () => { const v = POP[sel.querySelector('select').value]; ['pp-n', 'pp-p', 'pp-s', 'pp-m', 'pp-pm', 'pp-g'].forEach((i, k) => $(i).value = v[1 + k]); run(); };
    sel.querySelector('select').onchange = apply; body.querySelectorAll('input').forEach(i => i.oninput = () => run()); apply();
  });

  // ---------- L5: more medicine concepts ----------
  const MED = [
    ['Newborn screening', 'A few drops of blood from a baby’s heel are tested for conditions where early treatment prevents harm, such as PKU. It is screening: a positive result means "test further", not "has the condition".', 'Why is screening offered to every baby, but a genome sequence is not?'],
    ['Carrier screening', 'People who plan a family can learn whether they carry one copy of a recessive condition such as cystic fibrosis. Two carriers have a 1 in 4 chance with each pregnancy of a child with the condition.', 'How does knowing change choices, and who should decide?'],
    ['Prenatal screening and diagnosis', 'Screening (a blood test and scan) estimates chances, for example of Down’s syndrome. Diagnostic tests look at the baby’s own chromosomes and are offered after a high-chance result. The first gives a risk, the second an answer.', 'What is the difference between a risk and a diagnosis?'],
    ['Polygenic scores', 'For common conditions such as heart disease, thousands of small DNA differences each add a little. A score adds them up. It shifts the chance, does not decide it, and works less well in groups under-represented in the research.', 'Why can a high score still mean you never get the disease?'],
    ['Cancer predisposition', 'Inherited changes in genes such as BRCA1 raise the chance of some cancers but do not make them certain. Most cancers are not inherited and come from changes that build up in one tissue.', 'Who in a family might want to know, and who might not?'],
    ['Gene therapy and gene editing', 'Some treatments now add a working copy of a gene or edit a cell’s DNA, for example for some blood conditions. They are specialised, costly and tested in carefully run trials.', 'How should a health system decide who gets access to a very expensive one-time treatment?'],
    ['Finding a diagnosis in rare disease', 'Sequencing the protein-coding part of the genome (the exome) can find the change behind a rare condition in a share of families after years without an answer. Many changes are "variants of uncertain significance".', 'What should happen when a test finds something the family did not ask about?'],
    ['Mitochondrial DNA conditions', 'Mitochondria have their own small genome (in the Small genomes lab), passed on by the mother. Changes can affect energy-hungry organs such as muscle and brain, and different cells can carry different amounts.', 'Why can two children of one mother be affected very differently?'],
    ['Genetic privacy and fairness', 'DNA is shared with relatives, so one person’s result says something about family members. Rules differ by country on insurance and employment. Genome Lab never needs your own DNA and keeps nothing on a server.', 'Who should be able to see your genetic information?']
  ];
  lab('medconcepts', 'More medicine concepts: screening, scores, therapy and ethics', 'IB D3; AP 6; CAPS Gr 12 and Life Sciences; health and bioethics courses', body => {
    body.append(h('p', {}, 'Concept cards that link the genes in this app to how genetics is used in health care. They explain ideas and raise questions. They are not medical advice, and no card gives a treatment or a dose.'));
    MED.forEach(([t, d, q]) => body.append(h('details', {}, h('summary', { text: t }), h('p', { text: d }), h('p', {}, h('b', { text: 'Discuss: ' }), q))));
  });

  // ---------- P3: challenges ----------
  const B = 'TCAG', AAS = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', CODON = {}; { let n = 0; for (const a of B) for (const b of B) for (const c of B) CODON[a + b + c] = AAS[n++]; }
  const AA_NAME = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': 'Stop', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly' };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  lab('challenges', 'Challenges: three quick games', 'IGCSE 6; IB D1.2; AP 6; CAPS Gr 12; ages 10 and up', body => {
    const best = store('gl-game-best') || {}, o = out(), area = h('div'), score = h('div', { 'aria-live': 'polite' });
    body.append(h('p', {}, 'Ten questions each. Your best scores stay on this device only.'), h('div', { class: 'row' }, button('Codon decoder', () => game('codon')), button('Mutation detective', () => game('mut')), button('Cross predictor', () => game('cross'))), score, area, o);
    function q(kind) {
      if (kind === 'codon') { const c = pick(Object.keys(CODON)), ans = AA_NAME[CODON[c]], opts = new Set([ans]); while (opts.size < 4) opts.add(pick(Object.values(AA_NAME))); return { t: 'Which amino acid does the codon ' + c + ' code for (Stop included)?', opts: [...opts].sort(() => Math.random() - 0.5), ans }; }
      if (kind === 'mut') { let c, d; do { c = pick(Object.keys(CODON)); const i = Math.floor(Math.random() * 3); d = c.slice(0, i) + pick(['A', 'C', 'G', 'T'].filter(x => x !== c[i])) + c.slice(i + 1); } while (CODON[c] === '*' && false); const a = CODON[c], b = CODON[d], ans = a === b ? 'Silent' : b === '*' ? 'Nonsense' : a === '*' ? 'Stop lost' : 'Missense'; return { t: 'A codon changes from ' + c + ' (' + AA_NAME[a] + ') to ' + d + ' (' + AA_NAME[b] + '). What kind of mutation is it?', opts: ['Silent', 'Missense', 'Nonsense', 'Stop lost'], ans }; }
      const cr = pick([['Aa × Aa', '25% recessive', 'Aa × Aa gives AA, Aa, Aa, aa: one in four.'], ['Aa × aa', '50% recessive', 'Half of the children are aa.'], ['AA × aa', '0% recessive', 'Every child is Aa and shows the dominant trait.'], ['aa × aa', '100% recessive', 'Both parents can only give a.']]); return { t: 'Cross ' + cr[0] + ': what share of children show the recessive trait?', opts: ['0% recessive', '25% recessive', '50% recessive', '100% recessive'], ans: cr[1], why: cr[2] };
    }
    function game(kind) {
      let n = 0, pts = 0; const next = () => {
        if (n === 10) { const bk = kind, prev = best[bk] || 0; if (pts > prev) { best[bk] = pts; store('gl-game-best', best); } area.replaceChildren(h('h3', { text: 'Score: ' + pts + ' / 10' }), note('Best on this device: ' + (best[bk] || 0) + ' / 10')); return; }
        const Q = q(kind); n++; score.textContent = 'Question ' + n + ' of 10, score ' + pts;
        area.replaceChildren(h('p', { text: Q.t }), h('div', { class: 'row' }, ...Q.opts.map(op => button(op, () => { const good = op === Q.ans; if (good) pts++; area.replaceChildren(h('p', { text: (good ? 'Correct. ' : 'Not quite: ' + Q.ans + '. ') + (Q.why || '') }), button('Next', next)); }))));
      }; next();
    }
  });

  // ---------- wrap setupLabs: P1 age bands and P4 read aloud ----------
  const BAND = ['5 to 7', '8 to 11', '12 to 15', '16 to 18', 'University', 'Researcher'];
  const MINB = { zoom: 0, challenges: 0, organisms: 1, dna: 1, breeding: 1, timeline: 1, variation: 2, pedigree: 2, course: 2, karyotype: 2, browser: 2, whereexpressed: 2, region: 2, align: 4, pgx: 4, yourdna: 4, medconcepts: 4, packs: 4, proteinchange: 3, genetree: 3 };
  const PLAIN = { zoom: 'Your body is made of tiny cells. Inside each cell is a long string of letters called DNA. This lab zooms in to show you.', challenges: 'Games with the letters of DNA. Answer ten questions and beat your best score!', organisms: 'Every living thing has DNA, even plants, cows and tiny germs. See how big each one’s DNA is.', dna: 'DNA is made of four letters. They pair up like puzzle pieces. Build some and see what they make.', breeding: 'Farmers pick the best plants and animals to be parents. Over time the babies change.', timeline: 'Life on Earth is very, very old. Scroll through its story.', variation: 'Why are no two people exactly alike? Some things come from genes and some from how we live.', pedigree: 'A family tree can show who carries a trait. Square and circle shapes show boys and girls.', course: 'Medicine only works if you finish the course. See what happens to germs if you stop early.', karyotype: 'Chromosomes are the packages that hold DNA. People usually have 46. Count them here.', browser: 'A map of the DNA packages, with dots where some genes live.', whereexpressed: 'Every cell has the same DNA, but each part of the body uses different genes. See which gene works where.', region: 'Zoom into a small stretch of a chromosome and see which genes are there.' };
  const wrap = window.setupLabs;
  window.setupLabs = function () {
    wrap();
    const pickEl = $('lab-pick'), syl = $('lab-syl'); if (!pickEl || !syl) return;
    const all = [...pickEl.options], bsel = h('select', { id: 'lab-band', 'aria-label': 'Age band' }, ...BAND.map((b, i) => new Option(b, i)));
    bsel.value = store('gl-band') != null ? store('gl-band') : 5;
    const hint = h('p', { class: 'note', id: 'lab-plain', 'aria-live': 'polite' });
    const apply = () => { const b = +bsel.value; store('gl-band', b); all.forEach(op => { const need = MINB[op.value] != null ? MINB[op.value] : 3; op.hidden = op.disabled = need > b; });
      if (pickEl.selectedOptions[0] && pickEl.selectedOptions[0].hidden) { const f = all.find(op => !op.hidden); if (f) { pickEl.value = f.value; pickEl.onchange(); } }
      hint.textContent = b <= 1 && PLAIN[pickEl.value] ? 'In plain words: ' + PLAIN[pickEl.value] : ''; };
    bsel.onchange = apply; const oc = pickEl.onchange; pickEl.onchange = function () { oc.call(this); apply(); };
    const say = button('Read this lab aloud', () => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance($('lab-body').innerText.slice(0, 6000)); u.lang = (document.documentElement.lang || 'en'); stop.hidden = false; u.onend = u.onerror = () => { stop.hidden = true; }; speechSynthesis.speak(u); }), stop = button('Stop reading', () => { if (window.speechSynthesis) speechSynthesis.cancel(); stop.hidden = true; }); stop.hidden = true;
    if (!window.speechSynthesis) { say.disabled = stop.disabled = true; say.title = 'This device has no speech voices.'; }
    syl.parentNode.parentNode.insertBefore(h('div', { class: 'row' }, h('label', {}, 'Level ', bsel), ' ', say, ' ', stop, hint), syl.parentNode); apply();
  };
})();
