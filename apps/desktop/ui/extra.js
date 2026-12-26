// Tabs, modes, populations, experiment designer, Cancer Lab, Medicine (variant and drug lookups), export and settings.
// Loaded before the main script; everything here runs later, from init(), so it can use the main script's globals.
const COLS = ['#0053d6', '#d4493f', '#1a9850', '#8e44ad', '#e08a00', '#00838f', '#6d4c41', '#c2185b'];
let lastPop = null, lastExp = null, lastCancer = null, studiesLoaded = false;

function download(name, text, mime) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime || 'text/plain' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch (e) { /* fall through to the text box */ }
  $('s-text').value = text; $('s-out').textContent = t('x-saved', name);
}
const fasta = (id, seq) => `>${id}\n${seq.replace(/(.{60})/g, '$1\n')}\n`.replace(/\n\n$/, '\n');
const csvCell = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v;
const csv = rows => rows.map(r => r.map(csvCell).join(',')).join('\n') + '\n';
const nums = str => String(str).split(/[,\s]+/).filter(Boolean).map(Number);

function showTab(name) {
  for (const p of document.querySelectorAll('[data-pane]')) p.hidden = p.dataset.pane !== name;
  for (const b of document.querySelectorAll('[role=tab][data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === name));
  if (name === 'cancer') loadStudies();
  if (name === 'med') { const g = genes[$('gene').selectedIndex]; if (g) { $('v-gene').value = g.symbol; if (g.uniprot) $('d-acc').value = g.uniprot; } }
}
function setMode(m) {
  document.body.classList.remove('m-discover', 'm-explore', 'm-lab'); document.body.classList.add('m-' + m); $('mode').value = m;
  try { localStorage.setItem('gl-mode', m); } catch (e) {}
  $('modeinfo').firstChild.textContent = t('mi-' + m);
  const cur = document.querySelector('[data-pane]:not([hidden])');
  const bad = cur && ((m === 'discover' && !['lab', 'inherit', 'learn', 'family'].includes(cur.dataset.pane)) || (m === 'explore' && cur.dataset.pane === 'data'));
  if (bad) showTab('labs');
}

function popParams() {
  const loci = Math.max(1, KIT.num('p-loci')), areas = +$('p-areas').value;
  const fit = s => { const v = nums(s); while (v.length < loci) v.push(0); return v.slice(0, loci); };
  return {
    size_per_area: KIT.num('p-size'), areas, loci, initial_freq: KIT.num('p-p0'),
    selection: areas === 1 ? [fit($('p-sel1').value)] : [fit($('p-sel1').value), fit($('p-sel2').value)],
    recombination: KIT.num('p-rec'), mutation: KIT.num('p-mut'), migration: areas === 1 ? 0 : KIT.num('p-mig'),
    generations: KIT.num('p-gens'), seed: KIT.num('p-seed'),
  };
}

function axes(c, x, w, h, ymax, xlab) {
  x.clearRect(0, 0, c.width, c.height); x.strokeStyle = '#888'; x.fillStyle = '#888'; x.lineWidth = 1; x.font = '11px sans-serif';
  x.strokeRect(34.5, 6.5, w, h);
  for (let k = 0; k <= 4; k++) { const y = 6 + h - h * k / 4; x.fillText((ymax * k / 4).toFixed(ymax <= 1 ? 2 : 0), 2, y + 4); }
  if (xlab) x.fillText(xlab, 34 + w - x.measureText(xlab).width, h + 22);
}

async function runPop() {
  const out = $('p-out'); out.replaceChildren();
  try {
    const p = popParams(); const r = await invoke('population', { p }); lastPop = { params: p, result: r };
    const c = $('p-chart'), x = KIT.ctx(c), W = c.width - 40, H = c.height - 34; axes(c, x, W, H, 1, t('p-gen'));
    const n = r.freq.length, legend = [];
    for (let a = 0; a < p.areas; a++) for (let j = 0; j < p.loci; j++) {
      x.strokeStyle = COLS[j % COLS.length]; x.lineWidth = 2; x.setLineDash(a ? [6, 4] : []); x.beginPath();
      r.freq.forEach((g, i) => { const px = 35 + i / Math.max(1, n - 1) * W, py = 6 + H - g[a][j] * H; i ? x.lineTo(px, py) : x.moveTo(px, py); });
      x.stroke(); legend.push([COLS[j % COLS.length], a, `${t('p-gene')} ${j + 1}${p.areas > 1 ? ' · ' + t('p-area') + ' ' + 'AB'[a] : ''}`]);
    }
    x.setLineDash([]);
    $('p-legend').replaceChildren(...legend.map(([col, a, txt]) => { const s = document.createElement('span'); const sw = document.createElement('span'); sw.className = 'sw'; sw.style.cssText = ''; sw.style.background = col; s.append(sw, txt + (a ? ' (- -)' : '')); return s; }));
    const L = n - 1, f = r.freq[L], f0 = r.freq[0];
    line(out, t('p-sum', r.mean_fitness[0].map(v => v.toFixed(2)).join(' / '), r.mean_fitness[L].map(v => v.toFixed(2)).join(' / '), r.diversity[0].toFixed(3), r.diversity[L].toFixed(3)));
    const tb = document.createElement('table'); tb.className = 't';
    tb.innerHTML = '<tr><th></th>' + f.map((_, a) => `<th>${t('p-area')} ${'AB'[a]}</th>`).join('') + '</tr>';
    for (let j = 0; j < p.loci; j++) { const tr = document.createElement('tr'); tr.innerHTML = `<td>${t('p-gene')} ${j + 1}</td>` + f.map((g, a) => `<td>${f0[a][j].toFixed(2)} → ${g[j].toFixed(2)}</td>`).join(''); tb.appendChild(tr); }
    out.appendChild(tb);
    if (p.loci > 1) line(out, t('p-ld', r.linkage_d[L].toFixed(3)));
  } catch (e) { out.textContent = String(e); }
}

async function runExp() {
  const out = $('x-out'); out.replaceChildren();
  try {
    const control = popParams(), treatment = JSON.parse(JSON.stringify(control)), v = KIT.num('x-val'), k = $('x-vary').value;
    if (k === 'sel1') treatment.selection[0][0] = v; else if (k === 'mig') treatment.migration = control.areas === 1 ? 0 : v;
    else if (k === 'size') treatment.size_per_area = Math.round(v); else if (k === 'rec') treatment.recombination = v; else treatment.mutation = v;
    const req = { control, treatment, replicates: KIT.num('x-reps'), measure: $('x-measure').value, locus: 0, area: 0 };
    const r = await invoke('experiment', { req }); lastExp = { request: req, result: r };
    const c = $('x-chart'), x = KIT.ctx(c), W = c.width - 40, H = c.height - 34;
    const all = [...r.control.values, ...r.treatment.values], ymax = r.measure === 'fitness' ? Math.max(1.1, ...all) * 1.05 : r.measure === 'diversity' ? Math.max(0.5, ...all) : 1;
    axes(c, x, W, H, ymax, '');
    [[r.control, 0, COLS[0], t('x-control')], [r.treatment, 1, COLS[1], t('x-treat')]].forEach(([g, i, col, name]) => {
      const cx = 35 + W * (i ? 0.72 : 0.28);
      g.values.forEach((val, j) => { const px = cx - 40 + ((j * 37) % 80), py = 6 + H - val / ymax * H; x.fillStyle = col + 'aa'; x.beginPath(); if (i) x.rect(px - 3, py - 3, 6, 6); else x.arc(px, py, 3.5, 0, 7); x.fill(); });
      x.strokeStyle = col; x.lineWidth = 3; const ym = 6 + H - g.mean / ymax * H; x.beginPath(); x.moveTo(cx - 48, ym); x.lineTo(cx + 48, ym); x.stroke();
      x.lineWidth = 1.5; const y1 = 6 + H - g.ci_high / ymax * H, y2 = 6 + H - g.ci_low / ymax * H; x.beginPath(); x.moveTo(cx, y1); x.lineTo(cx, y2); x.moveTo(cx - 8, y1); x.lineTo(cx + 8, y1); x.moveTo(cx - 8, y2); x.lineTo(cx + 8, y2); x.stroke();
      x.fillStyle = col; x.fillText(name, cx - 24, H + 22);
    });
    const row = (n, g) => `<tr><td>${n}</td><td>${g.n}</td><td>${g.mean.toFixed(3)}</td><td>${g.ci_low.toFixed(3)} to ${g.ci_high.toFixed(3)}</td></tr>`;
    const tb = document.createElement('table'); tb.className = 't';
    tb.innerHTML = `<tr><th></th><th>n</th><th>${t('x-mean')}</th><th>95%</th></tr>` + row(t('x-control'), r.control) + row(t('x-treat'), r.treatment); out.appendChild(tb);
    line(out, t('x-stat', r.difference.toFixed(3), r.t.toFixed(2), r.df.toFixed(1), r.p < 0.0001 ? '< 0.0001' : r.p.toFixed(4)));
    line(out, r.p < 0.05 ? t('x-yes') : t('x-no')); line(out, t('x-note'));
  } catch (e) { out.textContent = String(e); }
}

async function loadStudies() {
  if (studiesLoaded) return; $('c-out').textContent = t('loading');
  try {
    const s = await invoke('cancer_studies'); $('c-study').replaceChildren(...s.map(x => new Option(`${x.name} (${x.samples})`, x.id)));
    const i = s.findIndex(x => x.id.startsWith('brca')); if (i >= 0) $('c-study').selectedIndex = i; studiesLoaded = true; $('c-out').textContent = '';
  } catch (e) { $('c-out').textContent = String(e); }
}

async function runCancer() {
  const out = $('c-out'); out.textContent = t('loading');
  try {
    const gene = $('c-gene').value.trim().toUpperCase(), r = await invoke('gene_mutations', { gene, study: $('c-study').value }); lastCancer = r; out.replaceChildren();
    const g = genes.find(x => x.symbol.toUpperCase() === gene), maxPos = Math.max(g ? g.protein.length : 0, ...r.positions.map(p => p.position), 10);
    const c = $('c-chart'), x = KIT.ctx(c), W = c.width - 40, H = c.height - 34, ymax = Math.max(5, ...r.positions.map(p => p.count));
    axes(c, x, W, H, ymax, t('c-pos'));
    x.font = '11px sans-serif';
    for (const p of r.positions) {
      const px = 35 + p.position / maxPos * W, py = 6 + H - p.count / ymax * H;
      x.strokeStyle = '#888'; x.beginPath(); x.moveTo(px, 6 + H); x.lineTo(px, py); x.stroke();
      x.fillStyle = p.count >= 0.25 * ymax ? COLS[1] : COLS[0]; x.beginPath(); x.arc(px, py, p.count >= 0.25 * ymax ? 5 : 3, 0, 7); x.fill();
    }
    x.fillStyle = CanvasTextColor(); for (const p of [...r.positions].sort((a, b) => b.count - a.count).slice(0, 4)) { const px = 35 + p.position / maxPos * W, py = 6 + H - p.count / ymax * H; x.fillText(p.top_change, Math.min(px + 6, c.width - 40), py - 4); }
    const pct = r.sequenced_samples ? (100 * r.mutated_samples / r.sequenced_samples).toFixed(1) : '0';
    line(out, t('c-sum', r.gene, r.mutated_samples, r.sequenced_samples, pct, r.mutations));
    const types = Object.entries(r.by_type).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(' · '); line(out, types);
    const tb = document.createElement('table'); tb.className = 't'; tb.innerHTML = `<tr><th>${t('c-top')}</th><th>${t('c-n')}</th></tr>`;
    for (const p of [...r.positions].sort((a, b) => b.count - a.count).slice(0, 8)) { const tr = document.createElement('tr'), c1 = document.createElement('td'), c2 = document.createElement('td'); c1.textContent = `${p.top_change} (${p.position})`; c2.textContent = p.count; tr.append(c1, c2); tb.appendChild(tr); }
    out.appendChild(tb); line(out, r.credit + '. ' + t('c-note'));
  } catch (e) { out.textContent = String(e); }
}
function CanvasTextColor() { return getComputedStyle(document.body).color; }

async function runVar(fromLast) {
  const out = $('v-out'); out.textContent = t('loading');
  try {
    if (fromLast) {
      if (!last || last.kind !== 'Missense') { out.textContent = t('v-none'); return; }
      const g = genes[$('gene').selectedIndex]; $('v-gene').value = g.symbol; $('v-from').value = last.from; $('v-pos').value = last.residue; $('v-to').value = last.to;
    }
    const r = await invoke('clinvar', { gene: $('v-gene').value, from: $('v-from').value.toUpperCase(), pos: KIT.num('v-pos'), to: $('v-to').value.toUpperCase() });
    out.replaceChildren(); line(out, r.hgvs);
    if (!r.records.length) line(out, t('v-empty'));
    for (const x of r.records) { line(out, `${x.title}: ${x.germline || '–'}${x.review_status ? ' (' + x.review_status + ')' : ''}${x.oncogenicity ? ' · ' + t('v-onc') + ': ' + x.oncogenicity : ''}`); line(out, x.url); if (x.note) line(out, x.note); }
    line(out, r.credit + '. ' + t('v-note'));
  } catch (e) { out.textContent = String(e); }
}

const PHASE = p => p >= 4 ? t('d-approved') : p >= 3 ? t('d-phase', 3) : p >= 2 ? t('d-phase', 2) : p >= 1 ? t('d-phase', 1) : t('d-early');
async function runDrugs() {
  const out = $('d-out'); out.textContent = t('loading');
  try {
    const r = await invoke('known_drugs', { accession: $('d-acc').value }); out.replaceChildren();
    if (!r.target) { line(out, t('d-none')); return; }
    line(out, t('d-target', r.target, r.drugs.length));
    if (r.drugs.length) {
      const tb = document.createElement('table'); tb.className = 't'; tb.innerHTML = `<tr><th>${t('d-name')}</th><th>${t('d-mech')}</th><th>${t('d-status')}</th></tr>`;
      for (const d of r.drugs.slice(0, 25)) { const tr = document.createElement('tr'); const c1 = document.createElement('td'), c2 = document.createElement('td'), c3 = document.createElement('td'); c1.textContent = d.name; c2.textContent = d.mechanism; c3.textContent = PHASE(d.max_phase) + (d.first_approval ? ' · ' + d.first_approval : ''); tr.append(c1, c2, c3); tb.appendChild(tr); }
      out.appendChild(tb);
    }
    line(out, r.credit + '. ' + t('d-note'));
  } catch (e) { out.textContent = String(e); }
}

function settingsObject() { return { app: 'genome-lab', version: 1, population: popParams(), experiment: { vary: $('x-vary').value, value: KIT.num('x-val'), measure: $('x-measure').value, replicates: KIT.num('x-reps') }, gene: genes[$('gene').selectedIndex]?.symbol || '' }; }
function loadSettings(o) {
  if (o.app !== 'genome-lab' || !o.population) throw new Error(t('s-bad'));
  const p = o.population; $('p-size').value = p.size_per_area; $('p-areas').value = String(p.areas); $('p-loci').value = p.loci; $('p-p0').value = p.initial_freq;
  $('p-sel1').value = p.selection[0].join(', '); $('p-sel2').value = (p.selection[1] || p.selection[0]).join(', '); $('p-rec').value = p.recombination; $('p-mut').value = p.mutation; $('p-mig').value = p.migration; $('p-gens').value = p.generations; $('p-seed').value = p.seed;
  if (o.experiment) { $('x-vary').value = o.experiment.vary; $('x-val').value = o.experiment.value; $('x-measure').value = o.experiment.measure; $('x-reps').value = o.experiment.replicates; }
}

function extraLabels() {
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  $('evo-chart').setAttribute('aria-label', t('echart')); $('p-chart').setAttribute('aria-label', t('p-chartlabel')); $('x-chart').setAttribute('aria-label', t('x-chartlabel')); $('c-chart').setAttribute('aria-label', t('c-chartlabel'));
  if ($('modeinfo')) $('modeinfo').firstChild.textContent = t('mi-' + $('mode').value);
}

function setupExtra() {
  for (const b of document.querySelectorAll('[role=tab][data-tab]')) b.onclick = () => showTab(b.dataset.tab);
  let m = 'explore'; try { m = localStorage.getItem('gl-mode') || 'explore'; } catch (e) {}
  $('mode').onchange = e => setMode(e.target.value); setMode(m); showTab('labs');
  $('p-areas').onchange = () => { $('p-sel2-wrap').hidden = $('p-areas').value === '1'; }; $('p-areas').onchange();
  $('p-run').onclick = runPop; $('x-run').onclick = runExp; $('c-go').onclick = runCancer; $('v-go').onclick = () => runVar(false); $('v-last').onclick = () => runVar(true); $('d-go').onclick = runDrugs;
  $('e-prot').onclick = () => { const g = genes[$('gene').selectedIndex]; let f = fasta(`${g.symbol}|reference protein|UniProt ${g.uniprot}`, g.protein); if (last && last.protein_after) f += fasta(`${g.symbol}|changed protein|Genome Lab`, last.protein_after); download(`${g.symbol}_protein.fasta`, f); };
  $('e-cds').onclick = () => { const g = genes[$('gene').selectedIndex]; download(`${g.symbol}_cds.fasta`, fasta(`${g.symbol}|coding sequence|${g.assembly || 'Ensembl'}`, $('cds').value.trim())); };
  $('e-pdb').onclick = () => { if (!window.lastPdb) { $('s-out').textContent = t('e-nopdb'); return; } download('structure.pdb', window.lastPdb, 'chemical/x-pdb'); };
  $('e-pop').onclick = () => { if (!lastPop) { $('s-out').textContent = t('e-nopop'); return; } const r = lastPop.result, rows = [['generation', 'area', 'gene', 'frequency']]; r.freq.forEach((g, i) => g.forEach((a, k) => a.forEach((v, j) => rows.push([i, 'AB'[k], j + 1, v])))); download('population.csv', csv(rows), 'text/csv'); };
  $('e-exp').onclick = () => { if (!lastExp) { $('s-out').textContent = t('e-noexp'); return; } download('experiment.json', JSON.stringify(lastExp, null, 2), 'application/json'); };
  const offShow = i => { $('o-on').checked = i.offline; $('o-out').textContent = t('o-status', i); };
  const offSet = on => invoke('set_offline', { offline: on }).then(offShow).catch(() => {});
  $('o-on').onchange = e => { try { localStorage.setItem('gl-offline', e.target.checked ? '1' : '0'); } catch (x) {} offSet(e.target.checked); };
  const evShow = i => { $('ev-out').textContent = 'Evidence pack ' + i.version + ' (' + i.date + '), ' + i.origin + ': ' + i.sections.join(', ') + ' (' + Math.round(i.bytes / 1024) + ' KB).'; };
  invoke('evidence_status').then(evShow).catch(() => {});
  $('ev-file').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { evShow(await invoke('evidence_import', { text: await f.text() })); } catch (x) { $('ev-out').textContent = 'Could not add the pack: ' + (x.message || x); } e.target.value = ''; };
  $('o-clear').onclick = () => invoke('clear_cache').then(offShow).catch(() => {});
  let wasOff = false; try { wasOff = localStorage.getItem('gl-offline') === '1'; } catch (e) {}
  (wasOff ? offSet(true) : invoke('offline_status').then(offShow)).catch(() => {});
  $('s-save').onclick = () => download('genome-lab-settings.json', JSON.stringify(settingsObject(), null, 2), 'application/json');
  $('s-load').onclick = () => { try { loadSettings(JSON.parse($('s-text').value)); $('s-out').textContent = t('s-loaded'); } catch (e) { $('s-out').textContent = String(e.message || e); } };
}
