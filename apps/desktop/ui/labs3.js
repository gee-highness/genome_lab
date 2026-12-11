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
        detail.append(button('Copy as FASTA', () => { const t = '>' + (f[1] || f[0]) + ' ' + g.accession + ':' + f[3] + '-' + f[4] + (f[5] < 0 ? ' (reverse)' : '') + '\n' + dna.match(/.{1,70}/g).join('\n') + '\n'; if (navigator.clipboard) navigator.clipboard.writeText(t); }));
      }
      sel.onchange = () => { search.value = ''; showGenome(); }; search.oninput = renderList; showGenome();
    }).catch(e => { o.textContent = 'The genome file could not be loaded: ' + e; });
  });
})();
