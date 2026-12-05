// Cross lab (Inheritance tab): Punnett squares, expected vs observed offspring, chi-square in plain words.
// EGCSE Biology 6884 section 2.4 (monohybrid crosses, sex, codominance, sex linkage).
(function () {
  const X = window.GL_X;
  const add = (l, o) => Object.assign(X[l] = X[l] || {}, o);
  add('en', {
    'tab-inh': 'Inheritance',
    'h-inh': 'Inheritance: cross two parents',
    'inh-intro': 'Pick a trait and the two parents. The Punnett square shows every way the parents\' alleles can combine; then many virtual children are counted to see how close real results come to the expected ratio.',
    'i-trait': 'Trait', 'i-mother': 'Mother (female parent)', 'i-father': 'Father (male parent)', 'i-n': 'Number of children to count', 'i-seed': 'Seed', 'i-run': 'Cross',
    'i-gam': 'Gametes', 'i-geno': 'Genotype ratio', 'i-exp': 'expected', 'i-obs': 'counted',
    'i-chart': 'Expected and counted children for each phenotype',
    'i-sum': (n) => `Out of ${n} children:`,
    'i-row': (p, e, o, n) => `${p}: expected ${(e * 100).toFixed(1)}% (${(e * n).toFixed(1)}), counted ${o} (${(o / n * 100).toFixed(1)}%)`,
    'i-chi': (c, d, p) => `Chi-square = ${c.toFixed(2)} with ${d} degree(s) of freedom, p = ${p < 0.001 ? '< 0.001' : p.toFixed(3)}.`,
    'i-fit': 'The counts fit the expected ratio: the differences are small enough to be chance.',
    'i-nofit': 'The counts are further from the expected ratio than chance usually gives (p below 0.05). With small numbers this still happens about 1 time in 20.',
    'i-small': 'Few children: real families are small, so results often differ from the ratio. Try 1000 to see the ratio appear.',
    'i-syl': s => `Syllabus: EGCSE Biology 6884, ${s}.`
  });
  add('es', {
    'tab-inh': 'Herencia', 'h-inh': 'Herencia: cruza dos progenitores',
    'inh-intro': 'Elige un rasgo y los dos progenitores. El cuadro de Punnett muestra todas las combinaciones de alelos; después se cuentan muchos hijos virtuales para ver si se parecen a la proporción esperada.',
    'i-trait': 'Rasgo', 'i-mother': 'Madre', 'i-father': 'Padre', 'i-n': 'Número de hijos a contar', 'i-seed': 'Semilla', 'i-run': 'Cruzar',
    'i-gam': 'Gametos', 'i-geno': 'Proporción de genotipos', 'i-exp': 'esperado', 'i-obs': 'contado',
    'i-chart': 'Hijos esperados y contados para cada fenotipo',
    'i-sum': n => `De ${n} hijos:`,
    'i-row': (p, e, o, n) => `${p}: esperado ${(e * 100).toFixed(1)}% (${(e * n).toFixed(1)}), contados ${o} (${(o / n * 100).toFixed(1)}%)`,
    'i-chi': (c, d, p) => `Chi cuadrado = ${c.toFixed(2)} con ${d} grado(s) de libertad, p = ${p < 0.001 ? '< 0,001' : p.toFixed(3)}.`,
    'i-fit': 'Los recuentos encajan con la proporción esperada: las diferencias pueden deberse al azar.',
    'i-nofit': 'Los recuentos se alejan más de lo que suele dar el azar (p menor que 0,05). Aun así pasa 1 vez de cada 20.',
    'i-small': 'Pocos hijos: las familias reales son pequeñas y los resultados varían. Prueba con 1000.',
    'i-syl': s => `Programa: EGCSE Biology 6884, ${s}.`
  });
  add('fr', {
    'tab-inh': 'Hérédité', 'h-inh': 'Hérédité : croiser deux parents',
    'inh-intro': 'Choisissez un caractère et les deux parents. L\'échiquier de Punnett montre toutes les combinaisons d\'allèles ; puis on compte beaucoup d\'enfants virtuels pour comparer avec la proportion attendue.',
    'i-trait': 'Caractère', 'i-mother': 'Mère', 'i-father': 'Père', 'i-n': 'Nombre d\'enfants à compter', 'i-seed': 'Graine', 'i-run': 'Croiser',
    'i-gam': 'Gamètes', 'i-geno': 'Proportion des génotypes', 'i-exp': 'attendu', 'i-obs': 'compté',
    'i-chart': 'Enfants attendus et comptés pour chaque phénotype',
    'i-sum': n => `Sur ${n} enfants :`,
    'i-row': (p, e, o, n) => `${p} : attendu ${(e * 100).toFixed(1)} % (${(e * n).toFixed(1)}), compté ${o} (${(o / n * 100).toFixed(1)} %)`,
    'i-chi': (c, d, p) => `Khi-deux = ${c.toFixed(2)} avec ${d} degré(s) de liberté, p = ${p < 0.001 ? '< 0,001' : p.toFixed(3)}.`,
    'i-fit': 'Les comptes correspondent à la proportion attendue : les écarts peuvent venir du hasard.',
    'i-nofit': 'Les comptes s\'éloignent plus que ce que donne d\'habitude le hasard (p inférieur à 0,05). Cela arrive quand même 1 fois sur 20.',
    'i-small': 'Peu d\'enfants : les vraies familles sont petites, les résultats varient. Essayez 1000.',
    'i-syl': s => `Programme : EGCSE Biology 6884, ${s}.`
  });
  add('pt', {
    'tab-inh': 'Hereditariedade', 'h-inh': 'Hereditariedade: cruzar dois progenitores',
    'inh-intro': 'Escolha uma característica e os dois progenitores. O quadro de Punnett mostra todas as combinações de alelos; depois contam-se muitos filhos virtuais para comparar com a proporção esperada.',
    'i-trait': 'Característica', 'i-mother': 'Mãe', 'i-father': 'Pai', 'i-n': 'Número de filhos a contar', 'i-seed': 'Semente', 'i-run': 'Cruzar',
    'i-gam': 'Gâmetas', 'i-geno': 'Proporção de genótipos', 'i-exp': 'esperado', 'i-obs': 'contado',
    'i-chart': 'Filhos esperados e contados para cada fenótipo',
    'i-sum': n => `Em ${n} filhos:`,
    'i-row': (p, e, o, n) => `${p}: esperado ${(e * 100).toFixed(1)}% (${(e * n).toFixed(1)}), contados ${o} (${(o / n * 100).toFixed(1)}%)`,
    'i-chi': (c, d, p) => `Qui-quadrado = ${c.toFixed(2)} com ${d} grau(s) de liberdade, p = ${p < 0.001 ? '< 0,001' : p.toFixed(3)}.`,
    'i-fit': 'As contagens encaixam na proporção esperada: as diferenças podem ser acaso.',
    'i-nofit': 'As contagens afastam-se mais do que o acaso costuma dar (p abaixo de 0,05). Mesmo assim acontece 1 vez em 20.',
    'i-small': 'Poucos filhos: as famílias reais são pequenas e os resultados variam. Experimente 1000.',
    'i-syl': s => `Programa: EGCSE Biology 6884, ${s}.`
  });

  let traits = [];
  const el = id => document.getElementById(id);
  const opt = (v, txt) => new Option(txt || v, v);
  function genotypes(tr, male) {
    return tr.phenotypes.map(([g]) => g).filter(g => tr.linkage !== 'x_linked' || g.includes('Y') === male);
  }
  function fillParents() {
    const tr = traits[el('i-trait').selectedIndex]; if (!tr) return;
    const lab = g => `${g}  (${tr.phenotypes.find(p => p[0] === g)[1]})`;
    const fm = genotypes(tr, false), ml = genotypes(tr, true);
    el('i-mother').replaceChildren(...fm.map(g => opt(g, lab(g))));
    el('i-father').replaceChildren(...ml.map(g => opt(g, lab(g))));
    // a useful first cross: both parents heterozygous (or carrier mother)
    const het = fm.find(g => { const [a, b] = g.split(' '); return a !== b; });
    if (het) el('i-mother').value = het;
    const hetF = ml.find(g => { const [a, b] = g.split(' '); return a !== b && !g.includes('Y'); }) || ml.find(g => g.split(' ')[0] === tr.alleles[0]) || ml[0];
    if (tr.linkage !== 'x_linked' && het) el('i-father').value = het; else if (hetF) el('i-father').value = hetF;
    el('i-note').textContent = tr.note + ' ' + t('i-syl', tr.syllabus);
  }
  function chart(r) {
    const c = el('i-chart'), x = c.getContext('2d'), n = r.offspring, W = c.width, H = c.height - 40;
    x.clearRect(0, 0, W, c.height); x.font = '12px sans-serif';
    const k = r.outcomes.length, bw = Math.min(60, (W - 40) / (k * 3)), top = Math.max(...r.outcomes.map(o => Math.max(o.expected_fraction, o.observed / n))) || 1;
    r.outcomes.forEach((o, i) => {
      const x0 = 30 + i * (W - 40) / k, he = o.expected_fraction / top * (H - 20), ho = o.observed / n / top * (H - 20);
      x.fillStyle = '#9db7e8'; x.fillRect(x0, 10 + H - he, bw, he);
      x.fillStyle = '#0053d6'; x.fillRect(x0 + bw + 4, 10 + H - ho, bw, ho);
      x.fillStyle = '#222'; const words = o.phenotype.split(' '); let ln = '', y = 10 + H + 14;
      for (const w of words) { if (x.measureText(ln + w).width > (W - 40) / k - 8 && ln) { x.fillText(ln, x0, y); ln = ''; y += 13; } ln += w + ' '; }
      x.fillText(ln, x0, y);
    });
    x.fillStyle = '#9db7e8'; x.fillRect(W - 170, 4, 10, 10); x.fillStyle = '#222'; x.fillText(t('i-exp'), W - 155, 13);
    x.fillStyle = '#0053d6'; x.fillRect(W - 90, 4, 10, 10); x.fillStyle = '#222'; x.fillText(t('i-obs'), W - 75, 13);
    c.setAttribute('aria-label', t('i-chart'));
  }
  async function run() {
    const out = el('i-out'); out.replaceChildren();
    try {
      const tr = traits[el('i-trait').selectedIndex];
      const r = await invoke('cross', { traitId: tr.id, mother: el('i-mother').value, father: el('i-father').value, offspring: Math.max(1, +el('i-n').value || 100), seed: +el('i-seed').value || 0 });
      window.lastCross = r;
      const tb = document.createElement('table'); tb.className = 't punnett';
      const head = tb.insertRow(); const corner = document.createElement('th'); corner.textContent = '♀ \\ ♂'; head.appendChild(corner);
      r.father_gametes.forEach(g => { const th = document.createElement('th'); th.textContent = g; head.appendChild(th); });
      r.grid.forEach((row, i) => {
        const tr2 = tb.insertRow(); const th = document.createElement('th'); th.textContent = r.mother_gametes[i]; tr2.appendChild(th);
        row.forEach(cell => { const td = tr2.insertCell(); td.textContent = cell.genotype; const sm = document.createElement('small'); sm.textContent = cell.phenotype; td.appendChild(sm); });
      });
      el('i-grid').replaceChildren(tb);
      chart(r);
      line(out, t('i-geno') + ': ' + r.genotype_ratio.map(([g, c]) => `${c} ${g}`).join(' : '));
      line(out, t('i-sum', r.offspring));
      r.outcomes.forEach(o => line(out, t('i-row', o.phenotype, o.expected_fraction, o.observed, r.offspring)));
      if (r.df > 0) { line(out, t('i-chi', r.chi_square, r.df, r.p_value)); line(out, r.p_value >= 0.05 ? t('i-fit') : t('i-nofit')); }
      if (r.offspring < 50) line(out, t('i-small'));
    } catch (e) { line(out, String(e && e.message || e)); }
  }
  window.setupInherit = async function () {
    try { traits = await invoke('traits'); } catch (e) { return; }
    el('i-trait').replaceChildren(...traits.map(tr => opt(tr.id, tr.name)));
    el('i-trait').onchange = fillParents; fillParents();
    el('i-run').onclick = run;
  };
})();
