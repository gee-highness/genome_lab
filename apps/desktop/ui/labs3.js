// Small complete genomes: E. coli, yeast chromosome I, SARS-CoV-2, phage lambda, human mtDNA, HIV-1, a chloroplast.
// Data: small_genomes.json (NCBI RefSeq, public domain), 2 bits per letter. Works offline (precached by the service worker).
(function () {
  const { h, field, val, canvas, table, note, out, say, button, $ } = GLH;
  const L = window.GL_EXTRA_LABS = window.GL_EXTRA_LABS || [];
  const lab = (id, title, syl, build) => L.push({ id, title, syl, build });
  const COMP = { A: 'T', C: 'G', G: 'C', T: 'A', N: 'N' };
  const rc = s => s.split('').reverse().map(c => COMP[c] || 'N').join('');
  const B = 'TCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const CODON = {}; let n = 0; for (const a of B) for (const b of B) for (const c of B) CODON[a + b + c] = AA[n++];
  const translate = (s, mito) => { let p = ''; for (let i = 0; i + 2 < s.length; i += 3) { let c = s.slice(i, i + 3), a = CODON[c] || 'X'; if (mito) { if (c === 'AGA' || c === 'AGG') a = '*'; else if (c === 'ATA') a = 'M'; else if (c === 'TGA') a = 'W'; } if (a === '*') break; p += a; } return p; };
  let cache = null;
  async function load() { if (cache) return cache; const d = await (await fetch('small_genomes.json')).json(); cache = d; return d; }
  function seqOf(g) { if (g._s) return g._s; const bin = atob(g.seq2bit_b64), len = g.length, a = new Array(len); const ex = new Map(g.exceptions || []); for (let i = 0; i < len; i++) a[i] = ex.get(i) || 'ACGT'[(bin.charCodeAt(i >> 2) >> ((i & 3) * 2)) & 3]; return (g._s = a.join('')); }
  const gc = s => { let k = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === 'G' || c === 'C') k++; } return k / s.length; };

  lab('smallgenomes', 'Small complete genomes: read a whole genome', 'EGCSE 2.2; IGCSE 6; IB D1.1; AP 6; CAPS Gr 12; university genomics', body => {
    body.append(h('p', {}, 'These genomes are complete, from the NCBI RefSeq database, and are stored in the app so they work with no internet. Pick one, look at where its genes are, and read the real DNA of any gene and the protein it makes. A genome is just a very long text with the genes written along it.'));
    const o = out(); const cv = canvas('sg-map', 700, 300, 'Map of the genes along the chosen genome'); const sel = h('select', { id: 'sg-pick', 'aria-label': 'Genome' });
    const search = h('input', { id: 'sg-search', type: 'search', placeholder: 'Search genes (lacZ, spike, ND1)', size: 24, 'aria-label': 'Search genes' });
    const list = h('div', { id: 'sg-list' }), detail = h('div', { id: 'sg-detail', 'aria-live': 'polite' });
    body.append(h('label', {}, 'Genome ', sel), cv, o, h('label', {}, 'Find a gene ', search), list, detail);
    load().then(D => {
      D.genomes.forEach((g, i) => sel.append(new Option(g.name, i)));
      const colour = f => f[0] === 'CDS' ? '#0053d6' : f[0] === 'rRNA' ? '#d4493f' : '#1a9850';
      function draw(g) {
        const x = GLH.prep(cv), W = cv.width, Hh = cv.height; x.font = '11px sans-serif';
        if (g.length < 60000 || g.length > 0) { // linear bar, genes stacked by strand
          const left = 20, right = W - 20, y0 = Hh / 2, sc = (right - left) / g.length; x.fillStyle = '#ccd'; x.fillRect(left, y0 - 1, right - left, 2);
          g.features.forEach(f => { const px = left + f[3] * sc, w = Math.max(1, (f[4] - f[3]) * sc), up = f[5] > 0; x.fillStyle = colour(f); x.fillRect(px, up ? y0 - 22 : y0 + 4, w, 18); });
          x.fillStyle = '#444'; x.textAlign = 'left'; x.fillText('1', left, Hh - 8); x.textAlign = 'right'; x.fillText(g.length.toLocaleString() + ' letters', right, Hh - 8);
          x.textAlign = 'left'; x.fillText('forward strand genes above, reverse strand below · blue = protein genes, red = rRNA, green = tRNA', left, 14);
        }
      }
      function showGenome() {
        const g = D.genomes[+sel.value], s = seqOf(g); draw(g); o.replaceChildren(); detail.replaceChildren();
        const cds = g.features.filter(f => f[0] === 'CDS'), cl = (() => { let t = 0, e = 0; [...cds].sort((a, b) => a[3] - b[3]).forEach(f => { const st = Math.max(f[3], e + 1); if (f[4] >= st) { t += f[4] - st + 1; e = f[4]; } }); return t; })();
        say(o, g.name + ' — ' + g.description + '. Length: ' + g.length.toLocaleString() + ' letters. GC content: ' + (gc(s) * 100).toFixed(1) + '%. Protein genes: ' + cds.length + (g.features.length > cds.length ? ' (plus ' + (g.features.length - cds.length) + ' RNA genes)' : '') + '. About ' + Math.round(cl / g.length * 100) + '% of this genome codes for proteins.');
        o.append(note('Credit: ' + g.reference + '. Sequence: ' + g.sources[0].title + ' (public domain).'), h('a', { href: g.sources[0].url, target: '_blank', rel: 'noopener' }, 'Open the record at NCBI'));
        renderList();
      }
      function renderList() {
        const g = D.genomes[+sel.value], q = search.value.trim().toLowerCase();
        const rows = g.features.map((f, i) => [f, i]).filter(([f]) => !q || ((f[1] || '') + ' ' + (f[2] || '')).toLowerCase().includes(q)).slice(0, 40);
        list.replaceChildren(table(['Gene', 'Product', 'Type', 'Start', 'End', 'Strand', ''], rows.map(([f, i]) => [f[1] || '(unnamed)', f[2] || '', f[0], f[3], f[4], f[5] > 0 ? '+' : '−', button('Read', () => open(g, f))])), note(rows.length === 40 ? 'Showing the first 40 matches; type to narrow the list.' : rows.length + ' shown.'));
      }
      function open(g, f) {
        const s = seqOf(g); let dna = s.slice(f[3] - 1, f[4]); if (f[5] < 0) dna = rc(dna);
        const mito = g.accession === 'NC_012920.1'; detail.replaceChildren(h('h3', { text: (f[1] || 'gene') + ' — ' + (f[2] || f[0]) }));
        detail.append(h('p', {}, 'Position ' + f[3].toLocaleString() + '–' + f[4].toLocaleString() + ' on the ' + (f[5] > 0 ? 'forward' : 'reverse') + ' strand, ' + dna.length + ' letters. GC content ' + (gc(dna) * 100).toFixed(1) + '%.'), h('pre', { class: 'seq', tabindex: 0, 'aria-label': 'DNA sequence' }, dna.length > 900 ? dna.slice(0, 900) + '…' : dna));
        if (f[0] === 'CDS') {
          if (dna.length % 3) detail.append(note('This gene is made of more than one piece, so only the first piece is shown and it is not translated here.'));
          else { const p = translate(dna, mito); detail.append(h('p', { text: 'Protein made from it (' + p.length + ' amino acids' + (mito ? ', using the mitochondrial code' : '') + '):' }), h('pre', { class: 'seq', tabindex: 0, 'aria-label': 'Protein sequence' }, p.length > 600 ? p.slice(0, 600) + '…' : p), h('p', { text: 'The first three letters ' + dna.slice(0, 3) + ' are the start codon.' })); }
        }
        detail.append(button('Copy as FASTA', () => { const t = '>' + (f[1] || f[0]) + ' ' + g.accession + ':' + f[3] + '-' + f[4] + (f[5] < 0 ? ' (reverse)' : '') + '\n' + dna.match(/.{1,70}/g).join('\n') + '\n'; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => say(detail, 'Copied.')).catch(() => detail.append(h('pre', { class: 'mono', text: t }))); }));
      }
      sel.onchange = () => { search.value = ''; showGenome(); }; search.oninput = renderList; showGenome();
    }).catch(e => { o.textContent = 'The genome file could not be loaded: ' + e; });
  });

  // ---------- Comparative genomics: the same gene across species ----------
  lab('conservation', 'Same gene, many species: what evolution keeps', 'EGCSE 2.5; IGCSE 16/17; IB D4.1; AP 7; CAPS Gr 12 evolution; university evolution and genomics', body => {
    body.append(h('p', {}, 'Genes that do an important job change slowly. Here the human protein is lined up with the same protein from other animals (orthologues from Ensembl). Positions that are the same in almost every species are "conserved": a change there is much more likely to hurt. Positions that vary are tolerant.'));
    const o = out(), sel = h('select', { id: 'cv-gene', 'aria-label': 'Gene' }), cv = canvas('cv-strip', 700, 90, 'Conservation along the human protein: tall bars are positions shared by most species'), posIn = h('input', { id: 'cv-pos', type: 'number', min: 1, value: 1, 'aria-label': 'Position in the human protein' }), det = h('div', { 'aria-live': 'polite' });
    body.append(h('label', {}, 'Gene ', sel), o, cv, h('label', {}, 'Look at position ', posIn), note('Click the picture or type a number. Positions count the start methionine as 1, so the sickle-cell change in HBB (called E6V in older papers) is position 7 here.'), det);
    let P = null;
    fetch('orthologs.json').then(r => r.json()).then(D => {
      P = D; Object.keys(D.genes).sort().forEach(k => sel.append(new Option(k, k)));
      const cons = g => { const n = g.human.length, c = new Array(n).fill(0); g.orth.forEach(r => { for (let i = 0; i < n; i++) if (r.al[i] === g.human[i]) c[i]++; }); return c.map(v => v / Math.max(1, g.orth.length)); };
      function show() {
        const g = D.genes[sel.value], c = cons(g), n = g.human.length; g._c = c; o.replaceChildren();
        const meanId = g.orth.reduce((a, r) => a + r.pid, 0) / Math.max(1, g.orth.length), hi = c.filter(v => v >= 0.9).length;
        say(o, sel.value + ': human protein of ' + n + ' amino acids compared with ' + g.orth.length + ' species. Average identity with human: ' + meanId.toFixed(0) + '%. ' + Math.round(hi / n * 100) + '% of positions are the same in at least 90% of the species.');
        const rows = [...g.orth].sort((a, b) => b.pid - a.pid).map(r => [D.species[r.sp] ? D.species[r.sp].common : r.sp, D.species[r.sp] ? D.species[r.sp].group : '', r.pid.toFixed(0) + '%']);
        o.append(table(['Species', 'Group', 'Same as human'], rows), note('Distant animals share fewer positions than close relatives: the percentages roughly follow the tree of life. Source: Ensembl Compara orthologues (GRCh38 release at build time).'));
        const x = GLH.prep(cv), W = cv.width, Hh = cv.height, bw = W / n; x.fillStyle = '#e8eefc'; x.fillRect(0, 0, W, Hh);
        for (let i = 0; i < n; i++) { const v = c[i]; x.fillStyle = v >= 0.9 ? '#0053d6' : v >= 0.6 ? '#7aa0e8' : '#d4493f'; x.fillRect(i * bw, Hh - v * (Hh - 6), Math.max(1, bw), v * (Hh - 6)); }
        posIn.max = n; posIn.value = Math.min(+posIn.value || 1, n); look();
      }
      function look() {
        const g = D.genes[sel.value], i = Math.max(1, Math.min(g.human.length, +posIn.value || 1)) - 1, c = g._c ? g._c[i] : 0; det.replaceChildren();
        det.append(h('p', {}, 'Position ' + (i + 1) + ' is ' + g.human[i] + ' in humans. ' + Math.round(c * 100) + '% of the other species have the same amino acid here' + (c >= 0.9 ? ': strongly conserved, so a change is likely to matter.' : c < 0.5 ? ': it varies a lot, so changes here are more likely to be tolerated.' : '.')));
        const rows = g.orth.map(r => [D.species[r.sp] ? D.species[r.sp].common : r.sp, r.al[i] || '-']).slice(0, 60);
        det.append(table(['Species', 'Amino acid here'], rows), note('A dash means the species has a gap (no matching amino acid) at this place.'));
      }
      sel.onchange = show; posIn.oninput = look; cv.onclick = ev => { const r = cv.getBoundingClientRect(), g = D.genes[sel.value]; posIn.value = Math.max(1, Math.min(g.human.length, Math.ceil((ev.clientX - r.left) / r.width * g.human.length))); look(); };
      sel.value = D.genes.HBB ? 'HBB' : sel.options[0].value; show();
    }).catch(e => { o.textContent = 'The comparison data could not be loaded: ' + e; });
  });

  // ---------- Your own DNA: FASTA and VCF import (public or synthetic data only) ----------
  lab('yourdna', 'Your own sequences: open a FASTA or VCF file', 'University genomics and bioinformatics; A level 9700 (bioinformatics); IB D1; skills for research projects', body => {
    const getGenes = () => window.__TAURI__ ? window.__TAURI__.core.invoke('list_genes') : fetch('genes.json').then(r => r.json()).then(j => j.genes);
    body.append(h('p', {}, 'Open a FASTA file (DNA) or a VCF file (variants), or paste text. Everything is read on this device and nothing is uploaded. Use public or made-up data only: do not load a real person’s genome or medical data. This is for learning, not for health decisions.'));
    const o = out(), ta = h('textarea', { id: 'yd-text', rows: 8, cols: 70, spellcheck: 'false', 'aria-label': 'FASTA or VCF text' }), file = h('input', { type: 'file', id: 'yd-file', accept: '.fa,.fasta,.fna,.txt,.vcf', 'aria-label': 'Choose a file' });
    const ex = button('Load a made-up example', () => { ta.value = '>example made-up sequence\nGGATCCATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAAGCTCGCTTTCTTGCTGTCC\n'; run(); });
    const go = button('Analyse', run);
    body.append(h('label', {}, 'File ', file), ta, h('div', {}, go, ex), o);
    file.onchange = async () => { const f = file.files[0]; if (f) { ta.value = (await f.text()).slice(0, 5e6); run(); } };
    const rc2 = s => s.split('').reverse().map(c => COMP[c] || 'N').join('');
    function orfs(seq, min) { const out = []; for (const strand of [1, -1]) { const s = strand > 0 ? seq : rc2(seq); for (let f = 0; f < 3; f++) { let st = -1; for (let i = f; i + 2 < s.length; i += 3) { const c = s.slice(i, i + 3); if (st < 0 && c === 'ATG') st = i; if (st >= 0 && (c === 'TAA' || c === 'TAG' || c === 'TGA')) { if ((i - st) / 3 >= min) out.push({ strand, frame: f + 1, start: st, end: i + 3, dna: s.slice(st, i + 3) }); st = -1; } } } } return out.sort((a, b) => b.dna.length - a.dna.length); }
    async function run() {
      o.replaceChildren(); const text = ta.value.trim(); if (!text) return say(o, 'Paste text or choose a file first.');
      if (/^##fileformat=VCF|^#CHROM/m.test(text)) return vcf(text);
      const recs = []; let cur = null; text.split(/\r?\n/).forEach(l => { if (l.startsWith('>')) { cur = { id: l.slice(1).trim() || 'sequence', seq: '' }; recs.push(cur); } else if (cur) cur.seq += l.replace(/[^A-Za-z]/g, '').toUpperCase(); else { cur = { id: 'pasted sequence', seq: l.replace(/[^A-Za-z]/g, '').toUpperCase() }; recs.push(cur); } });
      const genes = await getGenes().catch(() => []);
      recs.slice(0, 20).forEach(r => {
        const s = r.seq.replace(/U/g, 'T'), bad = s.replace(/[ACGTN]/g, '').length; if (!s) return;
        o.append(h('h3', { text: r.id }), h('p', {}, s.length.toLocaleString() + ' letters. GC content ' + (gc(s) * 100).toFixed(1) + '%.' + (bad ? ' ' + bad + ' letters are not A, C, G, T or N (this may be a protein).' : '')));
        if (bad > s.length * 0.2) return;
        const O = orfs(s, 30).slice(0, 5);
        if (O.length) o.append(table(['Strand', 'Frame', 'Start', 'End', 'Length (aa)', 'Protein (start)', 'Matches library gene'], O.map(f => { const p = translate(f.dna); const m = genes.find(g => g.protein && g.protein.length >= 30 && p.includes(g.protein.slice(0, 30))) || genes.find(g => g.protein && p.length >= 30 && g.protein.includes(p.slice(0, 30))); return [f.strand > 0 ? '+' : '−', f.frame, f.start + 1, f.end, p.length, p.slice(0, 30) + (p.length > 30 ? '…' : ''), m ? m.symbol + ' (' + m.name + ')' : 'no match']; })), note('An open reading frame (ORF) runs from a start codon ATG to a stop codon. Long ORFs are likely to be genes. Matching compares to the ' + genes.length + ' genes bundled in Genome Lab.'));
        else o.append(note('No open reading frame of 30 or more amino acids was found.'));
      });
    }
    function vcf(text) {
      const rows = text.split(/\r?\n/).filter(l => l && !l.startsWith('#')).map(l => l.split('\t')); const tv = { A: 'G', G: 'A', C: 'T', T: 'C' }; let snv = 0, ind = 0, ts = 0, trv = 0; const chr = {}, hit = [];
      getGenes().then(genes => {
        rows.forEach(r => { const [c, pos, , ref, alt] = r; if (!ref || !alt) return; const ch = c.replace(/^chr/i, ''); chr[ch] = (chr[ch] || 0) + 1; ref.length === 1 && alt.split(',')[0].length === 1 ? (snv++, tv[ref] === alt[0] ? ts++ : trv++) : ind++;
          genes.filter(g => g.start && g.chromosome === ch && +pos >= g.start && +pos <= g.end).forEach(g => hit.push([g.symbol, c, pos, ref + ' → ' + alt])); });
        say(o, rows.length + ' variants: ' + snv + ' single-letter changes and ' + ind + ' insertions or deletions. Transitions to transversions: ' + (trv ? (ts / trv).toFixed(2) : 'n/a') + ' (about 2 is typical for real human data).');
        o.append(table(['Chromosome', 'Variants'], Object.entries(chr).sort((a, b) => b[1] - a[1]).slice(0, 25)));
        o.append(hit.length ? table(['Gene', 'Chromosome', 'Position', 'Change'], hit.slice(0, 50)) : note('No variant falls inside a gene bundled in Genome Lab (GRCh38 positions; if your file uses GRCh37 positions they will not match).'), note('Only the gene’s span is checked. Whether a change harms a protein needs the coding position and ClinVar evidence (see the Medicine tab). Information only.'));
      });
    }
  });
})();
