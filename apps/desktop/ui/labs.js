// Teaching labs (Labs tab). Each lab builds into #lab-body. Models run in the Rust core via the `api` command.
// Teaching models are labelled as such: made-up rates and fitnesses are for illustration, not measurements.
(function () {
  const { h, svg, field, val, num, setv, api, fmt, pct, pstr, canvas, lineChart, bars, table, note, out, say, fail, button, C, $ } = GLH;
  const LABS = [];
  const lab = (id, title, syl, build) => LABS.push({ id, title, syl, build });
  const rnd = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const section = (title, ...k) => h('div', { class: 'labsec' }, h('h3', { text: title }), ...k);

  // ---------- 1. DNA builder, transcription and translation ----------
  lab('dna', 'DNA builder: base pairing, mRNA and protein', 'EGCSE 2.1; IGCSE 6; IB A1.2, D1.2; AP 6', body => {
    const strand = 'ATGGTGCATCTGACTCCTGAG';
    const top = h('div', { class: 'strand mono' });
    body.append(h('p', {}, 'DNA has two strands. A pairs with T (2 hydrogen bonds) and C pairs with G (3 hydrogen bonds). Type the matching bottom strand, then check it.'),
      field('d-top', 'Top (coding) strand', 'text', strand, { size: 34 }), top,
      field('d-bot', 'Your bottom strand (same length)', 'text', '', { size: 34 }), button('Check my pairing', check), button('New strand', () => { const r = rnd(Date.now())(); let s = 'ATG'; const rr = rnd(Math.floor(r * 1e9)); for (let i = 0; i < 18; i++) s += 'ACGT'[Math.floor(rr() * 4)]; setv('d-top', s); setv('d-bot', ''); draw(); }));
    const res = out(); body.append(res);
    const comp = { A: 'T', T: 'A', C: 'G', G: 'C' };
    function draw() { top.replaceChildren(...[...val('d-top').toUpperCase()].map(b => h('span', { class: 'base b' + b, text: b }))); }
    $('d-top').oninput = draw; draw();
    function check() {
      res.replaceChildren(); const t = val('d-top').toUpperCase(), b = val('d-bot').toUpperCase();
      if (b.length !== t.length) return say(res, `The bottom strand needs ${t.length} letters.`);
      let ok = 0, bonds = 0; const cells = [...t].map((x, i) => { const good = comp[x] === b[i]; if (good) { ok++; bonds += x === 'A' || x === 'T' ? 2 : 3; } return h('span', { class: 'base ' + (good ? 'ok' : 'bad'), text: b[i] }); });
      res.append(h('div', { class: 'strand mono' }, ...cells));
      say(res, `${ok} of ${t.length} correct. Hydrogen bonds holding the pairs together: ${bonds}.`);
    }
    body.append(section('From DNA to protein', note('The top strand is the coding strand. The template strand is its complement; mRNA matches the coding strand with U instead of T; each codon of three letters is one amino acid.'), button('Transcribe and translate the top strand', async () => {
      const o = $('d-out'); o.replaceChildren();
      try {
        const r = await api('central_dogma', { dna: val('d-top') });
        o.append(h('div', { class: 'mono' }, 'Coding   5’ ' + val('d-top').toUpperCase() + ' 3’'), h('div', { class: 'mono' }, 'Template 3’ ' + r.template + ' 5’'), h('div', { class: 'mono' }, 'mRNA     5’ ' + r.mrna + ' 3’'),
          table(['Codon (mRNA)', 'Amino acid', 'Letter'], r.codons.map(c => [c.mrna, `${c.short} (${c.name})`, c.letter])), say(o, 'Protein: ' + r.protein));
      } catch (e) { fail(o, e); }
    }), h('div', { id: 'd-out', class: 'out', 'aria-live': 'polite' })));
    // replication
    const rep = h('div', {}); const mst = h('div', {});
    body.append(section('DNA replication is semi-conservative', note('Each new DNA molecule keeps one old strand (dark) and gets one new strand (light). Press the button to copy again.'), button('Replicate', () => { gen = Math.min(gen + 1, 4); drawRep(); }), button('Start again', () => { gen = 0; drawRep(); }), rep, mst));
    let gen = 0;
    function drawRep() {
      rep.replaceChildren(); const n = 2 ** gen;
      const mol = (a, b) => h('span', { class: 'dnamol' }, h('i', { class: a ? 'old' : 'new', title: a ? 'old strand' : 'new strand' }), h('i', { class: b ? 'old' : 'new', title: b ? 'old strand' : 'new strand' }));
      const mols = []; mols.push(mol(true, true)); // generation 0: both strands "old"
      if (gen === 0) rep.append(mols[0]); else { const list = []; for (let i = 0; i < n; i++) list.push(i < 2 ? mol(true, false) : mol(false, false)); rep.append(...list); }
      rep.append(h('p', { text: `After ${gen} copying round(s): ${n} molecule(s)${gen ? `, and exactly 2 of them still hold one original strand` : ''}.` }));
      // Meselson-Stahl bands
      const fr = gen === 0 ? [1, 0, 0] : [0, 2 / n, 1 - 2 / n]; // heavy, hybrid, light
      mst.replaceChildren(h('p', { text: 'Meselson and Stahl showed this by growing bacteria in heavy nitrogen (15N) then light (14N) and spinning the DNA in a density gradient:' }),
        h('div', { class: 'tube', role: 'img', 'aria-label': `Density tube after ${gen} generations: heavy ${pct(fr[0], 0)}, hybrid ${pct(fr[1], 0)}, light ${pct(fr[2], 0)}` },
          ...[['heavy (15N)', fr[0], 14], ['hybrid', fr[1], 40], ['light (14N)', fr[2], 66]].map(([nm, f, top2]) => f > 0 ? h('div', { class: 'band', style: `top:${top2}%;height:${Math.max(4, f * 24)}%;opacity:${0.35 + 0.65 * f}`, title: nm }, h('span', { text: `${nm} ${pct(f, 0)}` })) : null)));
    }
    drawRep();
  });

  // ---------- 2. Meiosis ----------
  lab('meiosis', 'Cell division: meiosis, crossing over and Down’s syndrome', 'EGCSE 2.2-2.3, 2.5c; IGCSE 17; IB D3.1; AP 5; CAPS Gr 12', body => {
    body.append(h('p', {}, 'Meiosis makes gametes with half the chromosomes. Independent assortment and crossing over shuffle the genes; if a pair fails to separate (non-disjunction) a gamete gets an extra or a missing chromosome.'),
      h('div', { class: 'row' }, field('m-pairs', 'Chromosome pairs', 'number', 23, { min: 1, max: 23 }), field('m-x', 'Crossovers per pair (mean)', 'number', 1.5, { min: 0, max: 3, step: 0.1 }), field('m-nd', 'Chance a pair fails to separate', 'number', 0, { min: 0, max: 1, step: 0.01 }), field('m-cells', 'Cells entering meiosis', 'number', 100, { min: 1, max: 500 }), field('m-seed', 'Seed', 'number', 1, { class: 'lab-only' }),
        button('Run meiosis', run), button('Try Down’s syndrome', () => { setv('m-pairs', 23); setv('m-nd', 0.1); run(); })));
    const o = out(); const cv = canvas('m-chart', 700, 220, 'Number of gametes with each chromosome count'); body.append(cv, o);
    async function run() {
      o.replaceChildren();
      try {
        const r = await api('meiosis', { pairs: num('m-pairs'), crossovers_per_pair: num('m-x'), nondisjunction: num('m-nd'), cells: num('m-cells'), seed: num('m-seed') | 0 });
        bars(cv, r.count_histogram.map(([c]) => c + ' chromosomes'), [{ color: C.blue, values: r.count_histogram.map(([, n]) => n) }], { label: 'Number of gametes with each chromosome count' });
        say(o, `${r.gametes_total} gametes: ${r.normal} normal (${pct(r.normal / r.gametes_total, 0)}), ${r.extra_chromosome} with an extra chromosome, ${r.missing_chromosome} missing one. Crossovers: ${r.crossovers_total}. Different normal gametes seen: ${r.distinct_combinations_seen} of ${r.possible_combinations} possible by assortment alone.`);
        say(o, r.note);
        o.append(h('p', { class: 'mono', text: 'First gametes (M = from mother’s chromosome, P = from father’s, X = crossed over, – = none): ' }),
          table(['Gamete', 'Origin of each pair’s chromosome', 'Chromosomes'], r.sample.map((g, i) => [String(i + 1), g.origin.replace(/-/g, '–'), String(g.chromosomes)])));
        const tab = await api('aneuploidy');
        o.append(h('h4', { text: 'When an abnormal gamete meets a normal one' }), table(['Abnormal gamete', 'Embryo', 'Result'], tab));
      } catch (e) { fail(o, e); }
    }
  });

  // ---------- 3. Variation ----------
  lab('variation', 'Variation: one gene or many genes plus environment', 'EGCSE 2.5b; IGCSE 18; AP 5; NGSS LS3-3', body => {
    body.append(h('p', {}, 'Compare discontinuous variation (separate classes, like blood groups) with continuous variation (a smooth curve, like height).'),
      h('div', { class: 'row' }, field('v-loci', 'Genes affecting the trait', 'number', 20, { min: 1, max: 50 }), field('v-f', 'Frequency of the “tall” allele', 'number', 0.5, { min: 0, max: 1, step: 0.05 }), field('v-e', 'Environment effect (spread)', 'number', 3, { min: 0, step: 0.5 }), field('v-n', 'Individuals', 'number', 2000, { min: 10, max: 50000 }), field('v-seed', 'Seed', 'number', 1, { class: 'lab-only' }),
        button('Show variation', run), button('One gene, no environment', () => { setv('v-loci', 1); setv('v-e', 0); run(); }), button('Many genes + environment', () => { setv('v-loci', 20); setv('v-e', 3); run(); })));
    const cv = canvas('v-chart', 700, 240, 'Histogram of the trait'); const o = out(); body.append(cv, o);
    async function run() {
      o.replaceChildren();
      try {
        const r = await api('polygenic', { loci: num('v-loci'), allele_freq: num('v-f'), effect: 1, env_sd: num('v-e'), n: num('v-n'), bins: Math.min(40, Math.max(8, num('v-loci') * 2 + 3)), seed: num('v-seed') | 0 });
        bars(cv, r.histogram.map(([lo]) => fmt(lo, 0)), [{ color: C.blue, values: r.histogram.map(([, n]) => n) }], { label: 'Histogram of the trait' });
        say(o, r.reading); say(o, `Mean ${fmt(r.mean, 1)}, spread (sd) ${fmt(r.sd, 1)}. Share of the variation that comes from genes in this group: ${pct(r.heritability, 0)}. The rest comes from the environment.`);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 4. Pedigree ----------
  const PEDS = {
    recessive: { name: 'Recessive: unaffected parents, affected daughter', q: 0.01, people: [['I-1', 'M', 0], ['I-2', 'F', 0], ['II-1', 'F', 1, 'I-1', 'I-2'], ['II-2', 'M', 0, 'I-1', 'I-2'], ['II-3', 'F', 0, 'I-1', 'I-2']] },
    xlinked: { name: 'X-linked recessive: affected grandson', q: 0.01, people: [['I-1', 'M', 0], ['I-2', 'F', 0], ['II-1', 'M', 1, 'I-1', 'I-2'], ['II-2', 'F', 0, 'I-1', 'I-2'], ['II-3', 'M', 0], ['III-1', 'M', 1, 'II-3', 'II-2'], ['III-2', 'F', 0, 'II-3', 'II-2']] },
    dominant: { name: 'Dominant: every affected person has an affected parent', q: 0.01, people: [['I-1', 'M', 1], ['I-2', 'F', 0], ['II-1', 'F', 1, 'I-1', 'I-2'], ['II-2', 'M', 0, 'I-1', 'I-2'], ['II-3', 'M', 1, 'I-1', 'I-2'], ['II-4', 'F', 0], ['III-1', 'F', 1, 'II-3', 'II-4'], ['III-2', 'M', 0, 'II-3', 'II-4']] },
  };
  lab('pedigree', 'Family trees (pedigrees) and carrier chances', 'EGCSE 2.4; IGCSE 17; CAPS Gr 12; nursing and genetics courses', body => {
    body.append(h('p', {}, 'Squares are males, circles are females, filled shapes are affected. These are made-up families for practice. The app finds which inheritance patterns fit and the chance each person carries the changed allele. This is teaching only, never advice about a real family.'),
      h('div', { class: 'row' }, field('p-pre', 'Example family', 'select', 'recessive', { options: Object.entries(PEDS).map(([k, v]) => [k, v.name]) }), field('p-q', 'How common the changed allele is in the population', 'number', 0.01, { min: 0.0001, max: 0.5, step: 0.001 }), button('Load example', () => load(val('p-pre'))), button('Add person', () => addRow(['', 'M', 0])), button('Analyse', analyse)));
    const rows = h('table', { class: 't' }); const cv = canvas('p-chart', 700, 260, 'Family tree drawing'); const o = out(); body.append(rows, cv, o);
    function addRow(p) {
      const r = rows.insertRow(); const sx = h('select', { 'aria-label': 'Sex of ' + p[0] }, new Option('Male', 'M'), new Option('Female', 'F')); sx.value = p[1];
      const ck = h('input', { type: 'checkbox', 'aria-label': 'Affected: ' + p[0] }); ck.checked = !!p[2];
      r.append(h('td', {}, h('input', { value: p[0], size: 6, 'aria-label': 'id' })), h('td', {}, sx), h('td', {}, ck, ' affected'), h('td', {}, h('input', { value: p[3] || '', size: 6, 'aria-label': 'father id' })), h('td', {}, h('input', { value: p[4] || '', size: 6, 'aria-label': 'mother id' })), h('td', {}, button('×', () => r.remove())));
    }
    function load(k) { rows.replaceChildren(h('tr', {}, ...['Id', 'Sex', 'Status', 'Father id', 'Mother id', ''].map(t => h('th', { text: t })))); PEDS[k].people.forEach(addRow); setv('p-q', PEDS[k].q); analyse(); }
    function people() {
      return [...rows.rows].slice(1).map(r => { const i = r.querySelectorAll('input'); return { id: i[0].value.trim(), sex: r.querySelector('select').value, affected: i[1].checked, father: i[2].value.trim() || null, mother: i[3].value.trim() || null }; });
    }
    function drawTree(ps) {
      const x = GLH.prep(cv); const depth = {}; const byId = Object.fromEntries(ps.map(p => [p.id, p]));
      const d = p => depth[p.id] != null ? depth[p.id] : (depth[p.id] = p.father && byId[p.father] ? Math.max(d(byId[p.father]), d(byId[p.mother])) + 1 : 0);
      ps.forEach(d); const gens = Math.max(...ps.map(p => depth[p.id])) + 1; const pos = {};
      for (let g = 0; g < gens; g++) { const row = ps.filter(p => depth[p.id] === g); row.forEach((p, i) => { pos[p.id] = [cv.width * (i + 1) / (row.length + 1), 36 + g * ((cv.height - 70) / Math.max(1, gens - 1 || 1))]; }); }
      x.strokeStyle = '#333'; x.lineWidth = 1.5;
      ps.forEach(p => { if (p.father && pos[p.father] && pos[p.mother]) { const [fx, fy] = pos[p.father], [mx, my] = pos[p.mother], midx = (fx + mx) / 2, cy = pos[p.id][1]; x.beginPath(); x.moveTo(fx, fy); x.lineTo(mx, my); x.stroke(); x.beginPath(); x.moveTo(midx, (fy + my) / 2); x.lineTo(midx, (fy + cy) / 2 + 8); x.lineTo(pos[p.id][0], (fy + cy) / 2 + 8); x.lineTo(pos[p.id][0], cy - 13); x.stroke(); } });
      ps.forEach(p => { const [px, py] = pos[p.id]; x.fillStyle = p.affected ? '#222' : '#fff'; x.beginPath(); if (p.sex === 'M') x.rect(px - 12, py - 12, 24, 24); else x.arc(px, py, 13, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#222'; x.fillText(p.id, px - 12, py + 28); });
      cv.setAttribute('aria-label', 'Family tree with ' + ps.length + ' people, ' + ps.filter(p => p.affected).length + ' affected');
    }
    async function analyse() {
      o.replaceChildren(); try {
        const ps = people(); drawTree(ps); const r = await api('pedigree', { people: ps, q: num('p-q') });
        say(o, r.reading);
        const best = Math.max(...r.results.map(m => m.likelihood));
        o.append(table(['Pattern', 'Can explain this family?', 'How well (1 = best)'], r.results.map(m => [m.name, m.fits ? '✓ yes' : '✗ no', m.fits ? fmt(m.likelihood / best, 2) : '–'])), note('How well compares the patterns for this one family using the allele frequency you chose. It is a teaching comparison, not proof.'));
        const fit = r.results.filter(m => m.fits); if (fit.length) { const sel = h('select', { id: 'p-mode' }, ...fit.map(m => new Option(m.name, m.mode))); const box = h('div'); o.append(h('label', {}, h('span', { text: 'Show carrier chances under: ' }), sel), box);
          const show = () => { const m = fit.find(x => x.mode === sel.value) || fit[0]; box.replaceChildren(table(['Person', 'Chance of 0 copies', '1 copy (carrier)', '2 copies'], m.people.map(p => [p.id, pct(p.copies[0], 0), pct(p.copies[1], 0), pct(p.copies[2], 0)]))); }; sel.onchange = show; show(); }
      } catch (e) { fail(o, e); }
    }
    load('recessive');
  });

  // ---------- 5. Hardy-Weinberg ----------
  lab('hw', 'Hardy–Weinberg: is a population in equilibrium?', 'A level 9700; IB D4.1; AP 7; university', body => {
    body.append(h('p', {}, 'If mating is random and nothing else changes allele frequencies, genotype frequencies are p², 2pq and q². Enter counts of AA, Aa and aa to test a real or made-up sample.'),
      h('div', { class: 'row' }, field('h-aa', 'AA', 'number', 90, { min: 0 }), field('h-ab', 'Aa', 'number', 420, { min: 0 }), field('h-bb', 'aa', 'number', 490, { min: 0 }), button('Test', run), button('Example: too few heterozygotes', () => { setv('h-aa', 300); setv('h-ab', 20); setv('h-bb', 680); run(); })));
    const cv = canvas('h-chart', 700, 230, 'Observed and expected genotype counts'); const o = out(); body.append(cv, o);
    async function run() {
      o.replaceChildren(); try {
        const r = await api('hw_test', { observed: [num('h-aa'), num('h-ab'), num('h-bb')] });
        bars(cv, ['AA', 'Aa', 'aa'], [{ name: 'expected', color: C.light, values: r.expected }, { name: 'observed', color: C.blue, values: r.observed }], { label: 'Observed and expected genotype counts' });
        say(o, `Allele frequencies: p = ${r.p.toFixed(3)}, q = ${r.q.toFixed(3)}. Expected counts: ${r.expected.map(v => v.toFixed(1)).join(', ')}.`); say(o, `Chi-square = ${r.chi_square.toFixed(2)}, 1 degree of freedom, ${pstr(r.p_value)}.`); say(o, r.reading);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 6. Dihybrid ----------
  lab('dihybrid', 'Two genes: dihybrid crosses, linkage and epistasis', 'A level 9700; IB D3.2; AP 5; CAPS Gr 12; CBSE 12', body => {
    const G = ['AaBb', 'AABb', 'AaBB', 'AABB', 'Aabb', 'aaBb', 'AAbb', 'aaBB', 'aabb'].map(x => [x, x]);
    body.append(h('p', {}, 'Two genes, A and B. If they are on different chromosomes (or far apart) they assort independently and a double heterozygote cross gives 9:3:3:1. Genes close together on one chromosome are linked and mostly travel together. Epistasis means one gene hides the effect of another.'),
      h('div', { class: 'row' }, field('x-m', 'Mother', 'select', 'AaBb', { options: G }), field('x-f', 'Father', 'select', 'AaBb', { options: G }),
        field('x-r', 'Genes are…', 'select', '0.5', { options: [['0.5', 'on different chromosomes (independent)'], ['0.4', '40 map units apart'], ['0.2', '20 map units apart'], ['0.1', '10 map units apart'], ['0', 'completely linked']] }),
        field('x-mrep', 'Mother: A with b (repulsion)', 'check', false), field('x-e', 'Interaction', 'select', 'none', { options: [['none', 'none (independent effects)'], ['recessive_epistasis', 'recessive epistasis (9:3:4)'], ['dominant_epistasis', 'dominant epistasis (12:3:1)'], ['duplicate_recessive', 'duplicate recessive (9:7)'], ['duplicate_dominant', 'duplicate dominant (15:1)']] }),
        field('x-n', 'Offspring to count', 'number', 1600, { min: 1, max: 100000 }), field('x-seed', 'Seed', 'number', 1, { class: 'lab-only' }), button('Cross', run)));
    const cv = canvas('x-chart', 700, 230, 'Expected and counted offspring for each phenotype'); const o = out(); body.append(cv, o);
    async function run() {
      o.replaceChildren(); try {
        const r = await api('dihybrid', { mother: val('x-m'), father: val('x-f'), mother_repulsion: val('x-mrep'), father_repulsion: false, recombination: +val('x-r'), epistasis: val('x-e'), offspring: num('x-n'), seed: num('x-seed') | 0 });
        o.append(h('p', { text: 'Gametes: mother ' + r.mother_gametes.map(g => `${g.alleles} ${pct(g.frequency, 0)}${g.recombinant ? ' (recombinant)' : ''}`).join(', ') + '; father ' + r.father_gametes.map(g => `${g.alleles} ${pct(g.frequency, 0)}`).join(', ') + '.' }));
        o.append(table([''].concat(r.father_gametes.map(g => g.alleles)), r.grid.map((row, i) => [r.mother_gametes[i].alleles].concat(row)), 'punnett'));
        bars(cv, r.outcomes.map(x => x.phenotype), [{ name: 'expected', color: C.light, values: r.outcomes.map(x => x.expected) }, { name: 'counted', color: C.blue, values: r.outcomes.map(x => x.observed) }], { label: 'Expected and counted offspring for each phenotype' });
        say(o, 'Ratio: ' + r.ratio + (r.map_distance_cm < 50 ? `  (recombination ${r.map_distance_cm.toFixed(0)}%: one map unit = 1% recombinant gametes)` : ''));
        o.append(table(['Phenotype', 'Expected', 'Counted'], r.outcomes.map(x => [x.phenotype, fmt(x.expected, 1), String(x.observed)])));
        if (r.df > 0) say(o, `Chi-square = ${r.chi_square.toFixed(2)}, ${r.df} degrees of freedom, ${pstr(r.p_value)}.`);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 7. Selection scenarios ----------
  const SEL = {
    malaria: ['Sickle cell where malaria is common (carriers survive best)', [0.85, 1, 0.2], 0.05],
    nomalaria: ['Sickle cell where there is no malaria', [1, 0.97, 0.2], 0.1],
    beneficial: ['A helpful new allele (dominant advantage)', [0.9, 1, 1], 0.02],
    harmful: ['A harmful recessive allele', [1, 1, 0.6], 0.2],
  };
  lab('selection', 'Natural selection on one gene, with drift', 'EGCSE 2.5g, 2.6; IGCSE 18; AP 7; NGSS LS4-3, LS4-4', body => {
    body.append(h('p', {}, 'Fitness is how many offspring survive to breed. Here the fitness numbers are made up for illustration. Thin lines are separate populations (drift makes them differ); the thick line is their average.'),
      h('div', { class: 'row' }, field('s-pre', 'Scenario', 'select', 'malaria', { options: Object.entries(SEL).map(([k, v]) => [k, v[0]]) }), field('s-w0', 'Fitness AA', 'number', 0.85, { step: 0.05, min: 0, max: 1.5 }), field('s-w1', 'Fitness Aa', 'number', 1, { step: 0.05, min: 0, max: 1.5 }), field('s-w2', 'Fitness aa', 'number', 0.2, { step: 0.05, min: 0, max: 1.5 }),
        field('s-p0', 'Start frequency of a', 'number', 0.05, { step: 0.01, min: 0, max: 1 }), field('s-n', 'Population size', 'number', 2000, { min: 2 }), field('s-g', 'Generations', 'number', 200, { min: 1, max: 1000 }), field('s-r', 'Populations', 'number', 8, { min: 1, max: 50 }), field('s-seed', 'Seed', 'number', 1, { class: 'lab-only' }), button('Run', run)));
    $('s-pre').onchange = () => { const s = SEL[val('s-pre')]; setv('s-w0', s[1][0]); setv('s-w1', s[1][1]); setv('s-w2', s[1][2]); setv('s-p0', s[2]); run(); };
    const cv = canvas('s-chart', 700, 260, 'Frequency of allele a over generations'); const o = out(); body.append(cv, o);
    async function run() {
      o.replaceChildren(); try {
        const g = num('s-g'); const r = await api('selection', { n: num('s-n'), p0: num('s-p0'), w: [num('s-w0'), num('s-w1'), num('s-w2')], generations: g, replicates: num('s-r'), seed: num('s-seed') | 0 });
        const series = r.freq.map(f => ({ color: '#9db7e8', ys: f, width: 1 })); series.push({ name: 'average', color: C.blue, ys: r.mean, width: 3 }); if (r.equilibrium != null) series.push({ name: 'balance point', color: C.red, ys: [r.equilibrium, r.equilibrium], xs: [0, g], dash: [6, 4] });
        lineChart(cv, series, { ymin: 0, ymax: 1, xmax: g, xlabel: 'generations', label: 'Frequency of allele a over generations' }); say(o, r.reading);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 8. Bottleneck and founder ----------
  const DR = { big: ['A large steady population', [[0, 5000]]], neck: ['Bottleneck: a disaster leaves 10 survivors', [[0, 5000], [20, 10], [40, 5000]]], founder: ['Founder effect: 10 settlers start a new population', [[0, 10], [30, 5000]]], small: ['A small steady population (50)', [[0, 50]]] };
  lab('drift', 'Genetic drift, bottlenecks and the founder effect', 'IGCSE 18; A level; IB D4.1; AP 7; NGSS LS4-3', body => {
    body.append(h('p', {}, 'No selection here: only chance. Small populations lose variety fast; a bottleneck or a few founders can change a population for good.'),
      h('div', { class: 'row' }, field('r-pre', 'Scenario', 'select', 'neck', { options: Object.entries(DR).map(([k, v]) => [k, v[0]]) }), field('r-p0', 'Start frequency of the allele', 'number', 0.5, { step: 0.05, min: 0, max: 1 }), field('r-g', 'Generations', 'number', 100, { min: 1, max: 2000 }), field('r-r', 'Populations', 'number', 12, { min: 1, max: 100 }), field('r-seed', 'Seed', 'number', 1, { class: 'lab-only' }), button('Run', run)));
    $('r-pre').onchange = run;
    const c1 = canvas('r-c1', 700, 230, 'Allele frequency in each population'), c2 = canvas('r-c2', 700, 170, 'Average heterozygosity over generations'); const o = out(); body.append(c1, c2, o);
    async function run() {
      o.replaceChildren(); try {
        const g = num('r-g'); const r = await api('drift', { sizes: DR[val('r-pre')][1], p0: num('r-p0'), generations: g, replicates: num('r-r'), seed: num('r-seed') | 0 });
        lineChart(c1, r.freq.map(f => ({ color: C.blue, ys: f, width: 1 })), { ymin: 0, ymax: 1, xmax: g, xlabel: 'generations', label: 'Allele frequency in each population' });
        lineChart(c2, [{ name: 'heterozygosity (2pq)', color: C.red, ys: r.heterozygosity, width: 2 }], { ymin: 0, ymax: 0.5, xmax: g, xlabel: 'generations', label: 'Average heterozygosity over generations' });
        say(o, `${r.fixed_or_lost} of ${r.freq.length} populations ended with the allele lost or fixed.`); say(o, r.reading);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 9. Drug course ----------
  const CRS = {
    full: ['Finish the whole course', { adherence: 1, stop_day: 30, resistant_fraction: 1e-12 }],
    early: ['Stop early, once you feel better', { adherence: 1, stop_day: 5, resistant_fraction: 1e-12 }],
    missed: ['Miss half of the doses', { adherence: 0.5, stop_day: 60, resistant_fraction: 1e-12 }],
    pre: ['Resistance already present, one drug only', { adherence: 1, stop_day: 30, resistant_fraction: 1e-6 }],
  };
  lab('course', 'Drug resistance: finishing the course matters', 'EGCSE 2.6d-e, 1.4; IGCSE 18; AP 7; public health', body => {
    body.append(h('p', {}, 'A model microbe population under a drug (TB, other bacteria, or a virus such as HIV with daily medicine). Numbers are illustrative; this is a concept model with no real pathogen data. The chart is on a log scale (each step up is ten times more).'),
      h('div', { class: 'row' }, field('c-pre', 'Scenario', 'select', 'full', { options: Object.entries(CRS).map(([k, v]) => [k, v[0]]) }), field('c-ad', 'Chance a dose is taken', 'number', 1, { min: 0, max: 1, step: 0.05 }), field('c-stop', 'Last day of treatment', 'number', 30, { min: 0, max: 730 }), field('c-res', 'Resistant fraction at the start', 'number', 1e-12, { min: 0, max: 1, step: 'any' }), field('c-days', 'Days to show', 'number', 120, { min: 10, max: 730 }), field('c-seed', 'Seed', 'number', 1, { class: 'lab-only' }), button('Run', run)));
    $('c-pre').onchange = () => { const s = CRS[val('c-pre')][1]; setv('c-ad', s.adherence); setv('c-stop', s.stop_day); setv('c-res', s.resistant_fraction); run(); };
    const cv = canvas('c-chart', 700, 250, 'Sensitive and resistant microbes over days, log scale'); const o = out(); body.append(cv, o);
    async function run() {
      o.replaceChildren(); try {
        const d = num('c-days'); const r = await api('course', { start: 1e9, resistant_fraction: num('c-res'), growth: 1.8, resistance_cost: 0.05, kill_sensitive: 0.97, kill_resistant: 0.1, adherence: num('c-ad'), stop_day: num('c-stop'), days: d, capacity: 1e12, seed: num('c-seed') | 0 });
        const lg = a => a.map(v => (v < 1 ? -1 : Math.log10(v)));
        lineChart(cv, [{ name: 'sensitive', color: C.blue, ys: lg(r.sensitive), width: 2 }, { name: 'resistant', color: C.red, ys: lg(r.resistant), width: 2, dash: [6, 3] }], { ymin: -1, ymax: 12, xmax: d, xlabel: 'days (below 0 means none left)', yfmt: v => v < 0 ? 'none' : '10^' + Math.round(v), label: 'Sensitive and resistant microbes over days, log scale' });
        say(o, `Doses taken: ${r.doses_taken}.`); say(o, r.reading);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 10. Breeding ----------
  lab('breeding', 'Artificial selection: breeding for a trait', 'EGCSE 2.6a; IGCSE 18; agricultural colleges', body => {
    body.append(h('p', {}, 'Farmers pick the best animals or plants as parents. Progress each generation = heritability × how far the chosen parents beat the average (the breeder’s equation). Units are arbitrary: this is a teaching model, not breeding advice.'),
      h('div', { class: 'row' }, field('b-h', 'Heritability (0 to 1)', 'number', 0.4, { min: 0, max: 1, step: 0.05 }), field('b-s', 'Share chosen as parents', 'number', 0.1, { min: 0.02, max: 1, step: 0.02 }), field('b-n', 'Population size', 'number', 1000, { min: 10, max: 20000 }), field('b-g', 'Generations', 'number', 15, { min: 1, max: 100 }), field('b-seed', 'Seed', 'number', 1, { class: 'lab-only' }), button('Breed', run)));
    const c1 = canvas('b-c1', 700, 230, 'Average trait value over generations, observed and predicted'), c2 = canvas('b-c2', 700, 150, 'Inbreeding over generations'); const o = out(); body.append(c1, c2, o);
    async function run() {
      o.replaceChildren(); try {
        const g = num('b-g'); const r = await api('breeding', { n: num('b-n'), mean0: 100, sd: 10, heritability: num('b-h'), selected: num('b-s'), generations: g, seed: num('b-seed') | 0 });
        lineChart(c1, [{ name: 'average in the herd or crop', color: C.blue, ys: r.mean, width: 2.5 }, { name: 'breeder’s equation prediction', color: C.red, ys: r.predicted, dash: [6, 3], width: 2 }], { ymin: 95, xmax: g, xlabel: 'generations', label: 'Average trait value over generations' });
        lineChart(c2, [{ name: 'inbreeding', color: C.orange, ys: r.inbreeding, width: 2 }], { ymin: 0, ymax: Math.max(0.1, ...r.inbreeding), xmax: g, yfmt: v => pct(v, 0), xlabel: 'generations', label: 'Inbreeding over generations' });
        say(o, r.reading);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 11. Tree lab ----------
  lab('tree', 'Evolutionary trees from real proteins', 'IB A4.1; AP 7; NGSS LS4-1; A level; university', body => {
    body.append(h('p', {}, 'Compare the same protein in several species: the more letters differ, the longer ago their lineages split. Sequences come from Ensembl (saved on this device after the first fetch, so the tree works offline later). Try CYCS (cytochrome c), TP53, INS, MB or HBB.'),
      h('div', { class: 'row' }, field('t-sym', 'Gene symbol', 'text', 'CYCS', { size: 10 }), button('Build tree', run)));
    const cv = canvas('t-chart', 700, 340, 'Tree of relatedness between species'); const o = out(); body.append(cv, o);
    function draw(t) {
      const x = GLH.prep(cv); x.font = '13px sans-serif'; const leaves = []; (function w(n) { n.children.length ? n.children.forEach(w) : leaves.push(n); })(t);
      const L = 10, Rr = 150, W = cv.width - L - Rr, H = cv.height - 20, root = Math.max(t.height, 1e-9); let i = 0;
      const X = n => L + (1 - n.height / root) * W;
      (function pos(n) { if (!n.children.length) { n.y = 12 + (i++ + 0.5) * H / leaves.length; return n.y; } const ys = n.children.map(pos); n.y = (ys[0] + ys[ys.length - 1]) / 2; return n.y; })(t);
      x.strokeStyle = '#333'; x.lineWidth = 1.5;
      (function drawn(n) { if (!n.children.length) { x.fillStyle = '#111'; x.fillText(n.name, X(n) + 6, n.y + 4); return; } const ys = n.children.map(c => c.y); x.beginPath(); x.moveTo(X(n), Math.min(...ys)); x.lineTo(X(n), Math.max(...ys)); x.stroke(); n.children.forEach(c => { x.beginPath(); x.moveTo(X(n), c.y); x.lineTo(X(c), c.y); x.stroke(); drawn(c); }); })(t);
      cv.setAttribute('aria-label', 'Tree of ' + leaves.length + ' species: ' + leaves.map(l => l.name).join(', '));
    }
    async function run() {
      o.replaceChildren(h('div', { text: 'Fetching sequences…' })); try {
        const r = await invoke('species_tree', { symbol: val('t-sym').trim() }); o.replaceChildren(); draw(r.tree.tree);
        say(o, `Based on ${r.tree.names.length} species. Distance = share of letters that differ after aligning (a simple teaching measure).`);
        if (r.missing.length) say(o, 'Not found for this gene: ' + r.missing.join(', ') + '.');
        o.append(table([''].concat(r.tree.names), r.tree.distances.map((row, i) => [r.tree.names[i]].concat(row.map(v => v.toFixed(2))))), h('p', { class: 'mono', text: 'Newick: ' + r.tree.newick }));
      } catch (e) { fail(o, e); }
    }
  });

  // ---------- 12. Align ----------
  lab('align', 'Compare two sequences (alignment)', 'A level; IB; university bioinformatics', body => {
    body.append(h('p', {}, 'Line up two protein or DNA sequences to see matches, changes and gaps (insertions or deletions). The example is the start of haemoglobin beta, normal and sickle.'),
      field('a-a', 'Sequence 1', 'area', 'MVHLTPEEKSAVTALWGKV', { rows: 2 }), field('a-b', 'Sequence 2', 'area', 'MVHLTPVEKSAVTALWGKV', { rows: 2 }), button('Align', run));
    const o = out(); body.append(o);
    async function run() {
      o.replaceChildren(); try {
        const r = await api('align', { a: val('a-a').replace(/\s/g, '').toUpperCase(), b: val('a-b').replace(/\s/g, '').toUpperCase() });
        const mid = [...r.a].map((c, i) => (c === r.b[i] ? '|' : ' ')).join('');
        o.append(h('pre', { class: 'mono align', text: r.a + '\n' + mid + '\n' + r.b }));
        say(o, `${r.matches} of ${r.length} positions match (${pct(r.identity, 0)} identity). Gaps are shown as dashes; a bar marks an exact match.`);
      } catch (e) { fail(o, e); }
    }
    run();
  });

  // ---------- 13. Gel, PCR and DNA profiles ----------
  function drawGel(cv, ladder, lanes, o) {
    o = o || {}; const x = GLH.prep(cv), all = [ladder].concat(lanes), lw = cv.width / (all.length + 1), top = 24, hh = cv.height - 56;
    x.fillStyle = '#111'; x.fillRect(0, 0, cv.width, cv.height);
    all.forEach((l, i) => { const cx = lw * (i + 1); x.fillStyle = '#333'; x.fillRect(cx - lw * 0.32, top - 8, lw * 0.64, 6); x.fillStyle = '#ddd'; x.fillText(l.label.slice(0, 14), cx - lw * 0.4, cv.height - 6);
      l.bands.forEach(b => { x.fillStyle = i === 0 ? '#8ab4ff' : '#f2f2f2'; x.fillRect(cx - lw * 0.3, top + b.position * hh, lw * 0.6, 3); if (i === 0) { x.fillStyle = '#8ab4ff'; x.font = '10px sans-serif'; x.fillText(String(b.length), cx - lw * 0.3 - 28, top + b.position * hh + 4); x.font = '12px sans-serif'; } }); });
    cv.setAttribute('aria-label', o.label || 'Gel with lanes: ' + all.map(l => l.label + ' (' + l.bands.map(b => b.length).join(', ') + ' letters)').join('; '));
  }
  lab('gel', 'Gel electrophoresis, PCR and DNA profiles', 'CAPS Gr 12; CBSE 12 (DNA fingerprinting); A level; IB; AP 6', body => {
    const r = rnd(7); let dna = ''; for (let i = 0; i < 1500; i++) dna += 'ACGT'[Math.floor(r() * 4)];
    dna = dna.slice(0, 300) + 'GAATTC' + dna.slice(306, 700) + 'GGATCC' + dna.slice(706, 1100) + 'GAATTC' + dna.slice(1106);
    body.append(section('1. Cut DNA with enzymes', note('Restriction enzymes cut DNA at specific short sequences. Cut pieces are different lengths; in a gel, an electric field pulls the pieces through a jelly, and short pieces travel further. This made-up DNA has two EcoRI sites and one BamHI site.'),
      field('g-dna', 'DNA (A, C, G, T)', 'area', dna, { rows: 4 }), h('div', { class: 'row' }, field('g-e1', 'EcoRI (GAATTC)', 'check', true), field('g-e2', 'BamHI (GGATCC)', 'check', false), field('g-e3', 'HindIII (AAGCTT)', 'check', false), button('Cut and run the gel', digest)),
      canvas('g-c1', 480, 250, 'Gel of the digest'), h('div', { id: 'g-o1', class: 'out', 'aria-live': 'polite' })));
    async function digest() {
      const o = $('g-o1'); o.replaceChildren(); try {
        const en = [['g-e1', 'EcoRI'], ['g-e2', 'BamHI'], ['g-e3', 'HindIII']].filter(([i]) => val(i)).map(([, n]) => n);
        const r = await api('gel_digest', { seq: val('g-dna'), enzymes: en }); drawGel($('g-c1'), r.ladder, [{ label: 'Uncut', bands: [{ length: r.total, position: Math.max(0, (4 - Math.log10(r.total)) / 2) }] }, r.lane]);
        say(o, `Total length ${r.total} letters. ${r.cuts.length} cut(s) at ${r.cuts.join(', ') || 'none'}. Pieces: ${r.fragments.join(', ')} letters.`);
      } catch (e) { fail(o, e); }
    }
    body.append(section('2. Copy a region with PCR', note('PCR copies the region between two primers. A forward primer matches the top strand; the reverse primer matches the bottom strand (so it is the reverse complement of the top strand at the far end). Exact matches only.'),
      h('div', { class: 'row' }, button('Fill in primers for the first 400 letters', () => { setv('g-f', dna.slice(20, 40)); const t = dna.slice(380, 400); setv('g-rv', [...t].reverse().map(c => ({ A: 'T', T: 'A', C: 'G', G: 'C' }[c])).join('')); }), button('Run PCR', pcr)),
      field('g-f', 'Forward primer', 'text', '', { size: 28 }), field('g-rv', 'Reverse primer', 'text', '', { size: 28 }), h('div', { id: 'g-o2', class: 'out', 'aria-live': 'polite' })));
    async function pcr() {
      const o = $('g-o2'); o.replaceChildren(); try {
        const r = await api('gel_pcr', { template: val('g-dna'), forward: val('g-f'), reverse: val('g-rv') });
        say(o, r ? `Product found: ${r.length} letters (from position ${r.start + 1} to ${r.end}).` : 'No product: the primers did not both match, or they point the wrong way.');
      } catch (e) { fail(o, e); }
    }
    body.append(section('3. DNA profile case (an invented story)', note('A made-up sample and five invented suspects. Real forensic work uses many more places in the genome and careful statistics. Never use this to identify real people.'),
      h('div', { class: 'row' }, field('g-seed', 'Case number', 'number', 3, { min: 0 }), button('New case', loadCase), button('Show the answer', () => { if (window.__case) { $('g-o3').append(h('div', { text: 'Answer: ' + window.__case.case.suspects[window.__case.case.answer].name })); } })),
      canvas('g-c3', 700, 280, 'Gel of the scene sample and five suspects'), h('div', { id: 'g-o3', class: 'out', 'aria-live': 'polite' })));
    async function loadCase() {
      const o = $('g-o3'); o.replaceChildren(); try {
        const r = await api('gel_case', { seed: num('g-seed') | 0 }); window.__case = r; drawGel($('g-c3'), r.ladder, r.lanes, { label: 'Gel with the scene sample and five suspects, each with 12 bands' });
        say(o, r.case.story); const c = r.case; o.append(table(['Sample'].concat(c.loci_names), [c.scene].concat(c.suspects).map(p => [p.name].concat(p.loci.map(l => l[1] + ' / ' + l[2])))), note('Numbers are repeat counts of a short repeated sequence at each place (two copies, one from each parent). A match needs every place to agree.'));
      } catch (e) { fail(o, e); }
    }
    digest(); loadCase();
  });

  // ---------- 14. Enzymes: lock and key ----------
  lab('enzyme', 'Enzymes: lock and key, temperature and pH', 'EGCSE 5.0; IGCSE 5; IB B1.2; AP 3; drug-target teaching', body => {
    body.append(h('p', {}, 'An enzyme’s active site fits its substrate like a lock fits a key. Heat or the wrong pH changes the enzyme’s shape so the substrate no longer fits (denaturation). This is a teaching model with adjustable optimums.'),
      h('div', { class: 'row' }, field('z-t', 'Temperature (°C)', 'number', 37, { min: 0, max: 90 }), field('z-ph', 'pH', 'number', 7, { min: 1, max: 13, step: 0.5 }), field('z-to', 'Enzyme’s best temperature', 'number', 37, { min: 10, max: 80, class: 'lab-only' }), field('z-po', 'Enzyme’s best pH', 'number', 7, { min: 1, max: 13, step: 0.5, class: 'lab-only' }), field('z-sub', 'Substrate shape', 'select', '0', { options: [['0', 'matching key'], ['1', 'wrong key (a different shape)']] }), button('Update', run)));
    const cv = canvas('z-c1', 700, 200, 'Lock and key picture'), c2 = canvas('z-c2', 340, 200, 'Activity against temperature'), c3 = canvas('z-c3', 340, 200, 'Activity against pH'); const o = out(); body.append(cv, h('div', { class: 'row' }, c2, c3), o);
    const sig = (t, m) => 1 / (1 + Math.exp((t - m) / 2));
    const aT = (T, To) => { const sp = Math.pow(2, (T - To) / 10); return Math.min(1.6, sp) * sig(T, To + 8) / 1.0; };
    const aP = (P, Po) => Math.exp(-Math.pow((P - Po) / 1.6, 2));
    function run() {
      const T = num('z-t'), P = num('z-ph'), To = num('z-to'), Po = num('z-po');
      const norm = Math.max(...Array.from({ length: 91 }, (_, i) => aT(i, To))); const act = Math.min(1, aT(T, To) / norm) * aP(P, Po);
      const shape = sig(T, To + 8) * aP(P, Po); const warp = (1 - shape) * 26; const wrong = val('z-sub') === '1';
      const x = GLH.prep(cv); x.lineWidth = 2; x.strokeStyle = '#333'; x.fillStyle = '#d9e6ff';
      x.beginPath(); x.moveTo(60, 40); x.lineTo(300, 40); x.lineTo(300, 90); x.lineTo(240 + warp, 90); x.lineTo(240 + warp, 120 - warp / 2); x.lineTo(160 - warp, 120 - warp / 2); x.lineTo(160 - warp, 90); x.lineTo(60, 90); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#222'; x.fillText('enzyme (active site is the notch)', 70, 30);
      const fits = !wrong && warp < 8; const ky = fits ? 78 : 40; x.fillStyle = wrong ? C.orange : C.green; x.beginPath();
      if (wrong) { x.moveTo(190, ky); x.lineTo(225, ky); x.lineTo(207, ky + 36); x.closePath(); } else { x.rect(168, ky, 64, 42); } x.fill(); x.stroke();
      x.fillStyle = '#222'; x.fillText(fits ? 'substrate fits: reaction happens' : (wrong ? 'wrong shape: does not fit' : 'site changed shape: substrate cannot fit'), 60, 150);
      const gc = (c, f, v, xl) => { const g = GLH.prep(c); g.strokeStyle = '#999'; g.strokeRect(34, 10, c.width - 44, c.height - 40); g.strokeStyle = C.blue; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 100; i++) { const xv = xl[0] + (xl[1] - xl[0]) * i / 100, yy = 10 + (c.height - 40) * (1 - Math.min(1, f(xv))); const X = 34 + (c.width - 44) * i / 100; i ? g.lineTo(X, yy) : g.moveTo(X, yy); } g.stroke(); const vx = 34 + (c.width - 44) * (v - xl[0]) / (xl[1] - xl[0]); g.strokeStyle = C.red; g.beginPath(); g.moveTo(vx, 10); g.lineTo(vx, c.height - 30); g.stroke(); g.fillStyle = '#444'; g.fillText(xl[0] + '', 34, c.height - 16); g.fillText(xl[1] + '', c.width - 30, c.height - 16); g.fillText('activity', 4, 24); };
      gc(c2, t => aT(t, To) / norm, T, [0, 90]); gc(c3, p => aP(p, Po), P, [1, 13]);
      o.replaceChildren(h('div', { text: `Activity now: ${pct(act, 0)} of the best possible.` }), h('div', { text: fits ? 'The key fits the lock.' : 'No fit means no reaction, however much substrate there is.' }), note('Drugs often work the same way: a molecule shaped to fit an enzyme’s or receptor’s pocket and block it. Real drug design needs laboratory proof; this app does not design drugs.'));
    }
    ['z-t', 'z-ph', 'z-to', 'z-po', 'z-sub'].forEach(i => $(i).oninput = run); run();
  });

  // ---------- 15. Lac operon ----------
  lab('lac', 'Gene switch: the lac operon', 'A level 9700; IB D1.2; AP 6; CBSE 12 (gene regulation)', body => {
    body.append(h('p', {}, 'Bacteria only make lactose-digesting enzymes when lactose is present and glucose (an easier food) is not. Tick the conditions to see the switch.'),
      h('div', { class: 'row' }, field('l-lac', 'Lactose present', 'check', true), field('l-glu', 'Glucose present', 'check', false)));
    const box = h('div', { style: 'overflow-x:auto', tabindex: '0', role: 'group', 'aria-label': 'Lac operon diagram and explanation' }); body.append(box);
    function run() {
      const lac = val('l-lac'), glu = val('l-glu'); const repOn = !lac, cap = !glu; const level = repOn ? 'none (repressor blocks the operator)' : cap ? 'HIGH' : 'low (no help from CAP, as glucose is present)'; const lvl = repOn ? 0 : cap ? 1 : 0.15;
      const s = svg('svg', { viewBox: '0 0 640 150', role: 'img', 'aria-label': 'Lac operon diagram: ' + level, width: '100%', style: 'min-width:520px' });
      const rect = (x, w, c, t) => [svg('rect', { x, y: 70, width: w, height: 34, fill: c, stroke: '#333' }), svg('text', { x: x + 4, y: 92, 'font-size': 12 }, t)];
      s.append(...rect(20, 70, '#e6e6e6', 'CAP site'), ...rect(95, 70, '#cfe3ff', 'promoter'), ...rect(170, 70, repOn ? '#f4a6a0' : '#d6efd8', 'operator'), ...rect(245, 100, '#ffe9b8', 'lacZ'), ...rect(350, 100, '#ffe9b8', 'lacY'), ...rect(455, 100, '#ffe9b8', 'lacA'));
      if (repOn) s.append(svg('ellipse', { cx: 205, cy: 50, rx: 40, ry: 16, fill: '#d4493f' }), svg('text', { x: 172, y: 54, fill: '#fff', 'font-size': 12 }, 'repressor'));
      if (cap) s.append(svg('ellipse', { cx: 55, cy: 50, rx: 34, ry: 16, fill: '#1a9850' }), svg('text', { x: 28, y: 54, fill: '#fff', 'font-size': 11 }, 'CAP+cAMP'));
      s.append(svg('rect', { x: 20, y: 120, width: 600 * lvl, height: 12, fill: '#0053d6' }), svg('rect', { x: 20, y: 120, width: 600, height: 12, fill: 'none', stroke: '#999' }), svg('text', { x: 20, y: 146, 'font-size': 12 }, 'mRNA made: ' + level));
      box.replaceChildren(s, h('ul', {}, h('li', { text: lac ? 'Lactose is turned into allolactose, which binds the repressor and releases it from the operator.' : 'No lactose: the repressor sits on the operator and blocks RNA polymerase.' }), h('li', { text: glu ? 'Glucose is present: little cAMP, so CAP is not active and the promoter works weakly.' : 'No glucose: cAMP is high, CAP binds and helps RNA polymerase start strongly.' })));
    }
    ['l-lac', 'l-glu'].forEach(i => $(i).onchange = run); run();
  });

  // ---------- 16. Zoom journey ----------
  const ZOOM = [
    [0.34e-9, 'A DNA letter pair', 'Each base pair adds about 0.34 nanometres to the length of the double helix.'],
    [2e-9, 'The double helix', 'DNA is about 2 nanometres wide. Millions of times thinner than a hair.'],
    [5e-9, 'A protein', 'A haemoglobin molecule is about 5 nanometres across: coded by a gene, folded into a shape.'],
    [11e-9, 'DNA on histones (nucleosome)', 'DNA winds around histone proteins like thread on a bobbin, about 11 nanometres across.'],
    [5.4e-7, 'A gene stretched out', 'The HBB gene is roughly 1,600 letters, about half a micrometre if stretched straight. Many genes are far longer.'],
    [5e-6, 'A chromosome', 'Human chromosomes are a few micrometres long when packed for cell division.'],
    [7.5e-6, 'A red blood cell', 'About 7 to 8 micrometres across. It carries haemoglobin (and has no nucleus when mature).'],
    [1e-5, 'The cell’s nucleus and a typical cell', 'A nucleus is about 6 micrometres across; typical human cells are 10 to 30 micrometres. Each nucleus holds about 2 metres of DNA, coiled and folded.'],
    [1e-3, 'Tissue', 'Millimetres: thousands of cells working together, such as skin or muscle.'],
    [1.2e-1, 'An organ', 'Centimetres: an adult heart is about the size of a fist, about 12 centimetres long.'],
    [1.7, 'A body', 'About 1.7 metres for a typical adult. Around 37 trillion cells, nearly all carrying the same genome (about 3.1 billion base pairs).'],
  ];
  lab('zoom', 'Zoom journey: from DNA to a body', 'IGCSE 2, 17; CAPS; primary and secondary outreach', body => {
    body.append(h('p', {}, 'Slide through real sizes, from a DNA base pair to a whole body. Each step is about the size shown (approximate, from textbook values). These are labelled pictures, not predictions.'),
      h('div', { class: 'row' }, button('Smaller', () => step(-1)), field('zm-i', 'Scale', 'number', 1, { min: 0, max: ZOOM.length - 1 }), button('Bigger', () => step(1))));
    const cv = canvas('zm-c', 700, 190, 'Ruler of sizes from 0.1 nanometre to 10 metres'); const o = out(); body.append(cv, o);
    const step = d => { setv('zm-i', Math.max(0, Math.min(ZOOM.length - 1, num('zm-i') + d))); run(); };
    function run() {
      const i = num('zm-i') | 0, [sz, name, txt] = ZOOM[i]; const x = GLH.prep(cv), lo = -10, hi = 1, W = cv.width - 60, X = e => 30 + (e - lo) / (hi - lo) * W;
      x.strokeStyle = '#999'; x.beginPath(); x.moveTo(30, 100); x.lineTo(cv.width - 30, 100); x.stroke(); x.fillStyle = '#444';
      [['0.1 nm', -10], ['1 nm', -9], ['1 µm', -6], ['1 mm', -3], ['1 m', 0]].forEach(([l, e], i, all) => { x.beginPath(); x.moveTo(X(e), 94); x.lineTo(X(e), 106); x.stroke(); if (!i) window.KIT.ticks(x, all.map(([l, e]) => [l, X(e)]), 122); });
      ZOOM.forEach((z, j) => { x.fillStyle = j === i ? C.red : '#9db7e8'; x.beginPath(); x.arc(X(Math.log10(z[0])), 100, j === i ? 8 : 4, 0, 7); x.fill(); });
      x.fillStyle = '#111'; x.font = '14px sans-serif'; x.fillText(name, 30, 40); x.font = '12px sans-serif'; x.fillText('size about ' + (sz >= 1 ? sz + ' m' : sz >= 1e-3 ? (sz * 1e3) + ' mm' : sz >= 1e-6 ? (sz * 1e6).toPrecision(2) + ' µm' : (sz * 1e9).toPrecision(2) + ' nm'), 30, 60);
      o.replaceChildren(h('div', { text: `${name}: ${txt}` }), h('div', { text: `Step ${i + 1} of ${ZOOM.length}.` }));
    }
    $('zm-i').oninput = run; run();
  });

  // ---------- 17. Human evolution timeline ----------
  const TL = [
    [3.5e9, 'Earliest widely accepted evidence of life', 'Layered rock structures (stromatolites) and microfossils in rocks about 3.5 billion years old.'],
    [2.4e9, 'Oxygen builds up in the air', 'Photosynthetic bacteria changed the atmosphere (the Great Oxidation Event).'],
    [5.4e8, 'Cambrian explosion', 'Fossils of many animal groups appear in rocks about 540 million years old.'],
    [6.6e7, 'Mass extinction at the end of the Cretaceous', 'Non-bird dinosaurs die out; mammals diversify afterwards.'],
    [7e6, 'Human and chimpanzee lineages split', 'Estimates from DNA and fossils range from about 6 to 8 million years ago.'],
    [3.2e6, '“Lucy”, Australopithecus afarensis', 'A famous fossil skeleton from Ethiopia that walked upright, about 3.2 million years old.'],
    [2.8e6, 'Earliest fossils placed in our genus Homo', 'A jawbone from Ledi-Geraru, Ethiopia (about 2.8 million years old); other early Homo fossils are younger.'],
    [1.9e6, 'Homo erectus', 'Used fire and stone tools, spread beyond Africa; lived for well over a million years.'],
    [4e5, 'Neanderthals', 'Lived in Europe and western Asia from roughly 400,000 to about 40,000 years ago; modern humans carry a small share of Neanderthal DNA outside Africa.'],
    [3e5, 'Earliest Homo sapiens fossils', 'Fossils from Jebel Irhoud, Morocco, are about 300,000 years old.'],
    [6e4, 'Modern humans spread across the world', 'Estimates for the main spread out of Africa are around 50,000 to 70,000 years ago.'],
  ];
  lab('timeline', 'Evidence for evolution: a timeline of life and humans', 'CAPS (human evolution); CBSE 12; IB A4.1; NGSS LS4-1', body => {
    body.append(h('p', {}, 'Dates are approximate and are revised as new fossils and DNA studies appear. Evidence comes from fossils, rock dating, anatomy and comparing DNA.'));
    const t = h('div', { class: 'timeline' }); const fy = v => v >= 1e9 ? (v / 1e9) + ' billion years ago' : v >= 1e6 ? (v / 1e6) + ' million years ago' : (v / 1e3) + ' thousand years ago';
    TL.forEach(([y, n, d], i) => t.append(h('div', { class: 'tl' }, h('b', { text: fy(y) }), h('div', {}, h('strong', { text: n }), h('div', { text: d })))));
    body.append(t, note('Species names and dates change with research. Compare the Tree lab, which builds relatedness from protein sequences.'));
  });

  // ---------- 18. Biotechnology stories ----------
  lab('biotech', 'Genetic engineering, GMOs and gene editing (concepts)', 'EGCSE 3.1-3.2; IGCSE 21; IB D1.3; AP 6; CBSE 12 (biotechnology)', body => {
    const steps = [['The human insulin gene', 'The gene for insulin (INS) holds the instructions for the hormone that controls blood glucose.'], ['Carrier DNA', 'The gene is joined into a plasmid, a small circle of bacterial DNA, using enzymes that cut and join DNA.'], ['Into bacteria', 'Bacteria take up the plasmid. They are used because they grow fast, copy plasmids and read the genetic code the same way we do.'], ['Fermenter', 'The bacteria grow in large tanks (fermenters) and make human insulin as they grow.'], ['Purify and test', 'The insulin is separated, purified and tested before being used as medicine.']];
    body.append(section('The insulin story (concept only)', note('This explains what and why. It is not a laboratory protocol, and the app gives none.'), h('ol', {}, steps.map(([a, b]) => h('li', {}, h('b', { text: a + ': ' }), b)))),
      section('GMOs: points people discuss', table(['Possible advantages', 'Concerns and questions'], [['Higher yield or less pesticide use for some crops', 'Effects on other species and the wider environment'], ['Crops with added nutrients or drought tolerance', 'Seed costs and who owns the seed'], ['Medicines made cheaply (for example insulin)', 'Labelling and consumer choice'], ['Disease resistance in crops', 'Gene flow to wild relatives; need for long-term monitoring']]), note('Good answers weigh evidence on both sides and name the group affected.')),
      section('Gene editing (CRISPR): the idea', h('p', {}, 'A guide RNA matches a chosen DNA sequence; a protein (Cas9) cuts there; the cell’s repair changes or fixes the gene. Some approved treatments, for example for sickle cell disease, use this idea in specialised hospitals. Editing eggs, sperm or embryos (changes that pass to children) raises serious ethical questions and is heavily restricted in many countries. Genome Lab explains concepts only and provides no editing protocols.')));
  });

  // ---------- registry + tab ----------
  window.setupLabs = function () {
    const pick = $('lab-pick'), body = $('lab-body'), syl = $('lab-syl');
    LABS.push(...(window.GL_EXTRA_LABS || []).filter(x => !LABS.some(y => y.id === x.id)));
    pick.replaceChildren(...LABS.map(l => new Option(l.title, l.id)));
    const open = id => { const l = LABS.find(x => x.id === id) || LABS[0]; body.replaceChildren(); syl.textContent = 'Syllabus links: ' + l.syl + ' (topic level; check your own syllabus).'; try { l.build(body); } catch (e) { body.append(h('div', { class: 'err', text: String(e) })); } try { localStorage.setItem('gl-lab', l.id); } catch (e) { } };
    pick.onchange = () => open(pick.value);
    let first = LABS[0].id; try { first = localStorage.getItem('gl-lab') || first; } catch (e) { }
    pick.value = LABS.some(l => l.id === first) ? first : LABS[0].id; // the catalogue comes first, so nothing is opened yet
    window.openLab = id => { showTab('labs'); pick.value = id; open(id); };
  };
})();
