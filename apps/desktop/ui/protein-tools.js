// Protein tools (R3): effect of a single amino-acid change, and contact maps from predicted structures. Pure functions, no network.
// Teaching heuristics only: they rank how different a change is; they do not diagnose anything.
(function (root) {
  const AA = 'ARNDCQEGHILKMFPSTWYV';
  const B62 = ['4 -1 -2 -2 0 -1 -1 0 -2 -1 -1 -1 -1 -2 -1 1 0 -3 -2 0', '-1 5 0 -2 -3 1 0 -2 0 -3 -2 2 -1 -3 -2 -1 -1 -3 -2 -3', '-2 0 6 1 -3 0 0 0 1 -3 -3 0 -2 -3 -2 1 0 -4 -2 -3', '-2 -2 1 6 -3 0 2 -1 -1 -3 -4 -1 -3 -3 -1 0 -1 -4 -3 -3', '0 -3 -3 -3 9 -3 -4 -3 -3 -1 -1 -3 -1 -2 -3 -1 -1 -2 -2 -1', '-1 1 0 0 -3 5 2 -2 0 -3 -2 1 0 -3 -1 0 -1 -2 -1 -2', '-1 0 0 2 -4 2 5 -2 0 -3 -3 1 -2 -3 -1 0 -1 -3 -2 -2', '0 -2 0 -1 -3 -2 -2 6 -2 -4 -4 -2 -3 -3 -2 0 -2 -2 -3 -3', '-2 0 1 -1 -3 0 0 -2 8 -3 -3 -1 -2 -1 -2 -1 -2 -2 2 -3', '-1 -3 -3 -3 -1 -3 -3 -4 -3 4 2 -3 1 0 -3 -2 -1 -3 -1 3', '-1 -2 -3 -4 -1 -2 -3 -4 -3 2 4 -2 2 0 -3 -2 -1 -2 -1 1', '-1 2 0 -1 -3 1 1 -2 -1 -3 -2 5 -1 -3 -1 0 -1 -3 -2 -2', '-1 -1 -2 -3 -1 0 -2 -3 -2 1 2 -1 5 0 -2 -1 -1 -1 -1 1', '-2 -3 -3 -3 -2 -3 -3 -3 -1 0 0 -3 0 6 -4 -2 -2 1 3 -1', '-1 -2 -2 -1 -3 -1 -1 -2 -2 -3 -3 -1 -2 -4 7 -1 -1 -4 -3 -2', '1 -1 1 0 -1 0 0 0 -1 -2 -2 0 -1 -2 -1 4 1 -3 -2 -2', '0 -1 0 -1 -1 -1 -1 -2 -2 -1 -1 -1 -1 -2 -1 1 5 -2 -2 0', '-3 -3 -4 -4 -2 -2 -3 -2 -2 -3 -2 -3 -1 1 -4 -3 -2 11 2 -3', '-2 -2 -2 -3 -2 -1 -2 -3 2 -1 -1 -2 -1 3 -3 -2 -2 2 7 -1', '0 -3 -3 -3 -1 -2 -2 -3 -3 3 1 -2 1 -1 -2 -2 0 -3 -1 4'].map(r => r.split(' ').map(Number));
  const KD = { A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5, L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2 };
  const VOL = { A: 88.6, R: 173.4, N: 114.1, D: 111.1, C: 108.5, Q: 143.8, E: 138.4, G: 60.1, H: 153.2, I: 166.7, L: 166.7, K: 168.6, M: 162.9, F: 189.9, P: 112.7, S: 89.0, T: 116.1, W: 227.8, Y: 193.6, V: 140.0 };
  const CHG = { D: -1, E: -1, K: 1, R: 1, H: 0.1 };
  const NAME = { A: 'alanine', R: 'arginine', N: 'asparagine', D: 'aspartate', C: 'cysteine', Q: 'glutamine', E: 'glutamate', G: 'glycine', H: 'histidine', I: 'isoleucine', L: 'leucine', K: 'lysine', M: 'methionine', F: 'phenylalanine', P: 'proline', S: 'serine', T: 'threonine', W: 'tryptophan', Y: 'tyrosine', V: 'valine' };
  const blosum = (a, b) => (AA.includes(a) && AA.includes(b)) ? B62[AA.indexOf(a)][AA.indexOf(b)] : null;
  // Score a change. conservation is 0..1 (share of other species with the same residue at this position), or null.
  function assess(wt, mut, conservation) {
    if (!AA.includes(wt) || !AA.includes(mut)) throw new Error('Use the one-letter codes of the 20 amino acids.');
    if (wt === mut) return { same: true, score: 0, level: 'no change', reasons: ['The two amino acids are the same.'] };
    const b = blosum(wt, mut), dh = KD[mut] - KD[wt], dv = VOL[mut] - VOL[wt], dc = (CHG[mut] || 0) - (CHG[wt] || 0), reasons = []; let s = 0;
    if (b <= -2) { s += 2; reasons.push('Substitution score ' + b + ' (BLOSUM62): such swaps are rare in related proteins.'); } else if (b < 1) { s += 1; reasons.push('Substitution score ' + b + ': uncommon swap.'); } else reasons.push('Substitution score ' + b + ': a common, similar swap.');
    if (Math.abs(dh) >= 3.5) { s += 1; reasons.push('Water-loving or water-hating character changes a lot (hydropathy ' + (dh > 0 ? '+' : '') + dh.toFixed(1) + ').'); }
    if (Math.abs(dv) >= 50) { s += 1; reasons.push('Size changes by ' + Math.abs(Math.round(dv)) + ' Å³ (' + (dv > 0 ? 'bigger' : 'smaller') + '): may not fit.'); }
    if (dc !== 0 && Math.abs(dc) >= 1) { s += 1; reasons.push('Electric charge changes (' + (CHG[wt] || 0) + ' to ' + (CHG[mut] || 0) + ').'); }
    if (wt === 'P' || mut === 'P') { s += 1; reasons.push('Proline bends the chain, so adding or removing it can reshape the protein.'); }
    if (wt === 'G' || mut === 'G') { s += 0.5; reasons.push('Glycine is the smallest amino acid and allows tight turns.'); }
    if (wt === 'C' || mut === 'C') { s += 0.5; reasons.push('Cysteine can form disulphide bridges.'); }
    if (conservation != null) { if (conservation >= 0.9) { s += 2; reasons.push(Math.round(conservation * 100) + '% of species have the original amino acid here: strongly conserved.'); } else if (conservation >= 0.6) { s += 1; reasons.push(Math.round(conservation * 100) + '% of species keep the original: fairly conserved.'); } else reasons.push('Only ' + Math.round(conservation * 100) + '% of species keep the original: this place varies in nature.'); }
    return { same: false, score: s, level: s >= 5 ? 'likely to matter' : s >= 3 ? 'might matter' : 'probably tolerated', blosum: b, dh, dv, dc, reasons };
  }
  // Per-residue hydropathy, smoothed over a window (Kyte-Doolittle).
  function hydropathy(seq, w) { w = w || 9; const h = [...seq].map(c => KD[c] == null ? 0 : KD[c]), r = h.length; return h.map((_, i) => { const a = Math.max(0, i - (w >> 1)), b = Math.min(r, i + (w >> 1) + 1); let s = 0; for (let k = a; k < b; k++) s += h[k]; return s / (b - a); }); }
  // C-alpha coordinates from a PDB text (first model, first chain seen).
  function parseCA(pdb) { const out = []; let chain = null; for (const l of pdb.split(/\r?\n/)) { if (l.startsWith('ENDMDL')) break; if (!l.startsWith('ATOM') || l.slice(12, 16).trim() !== 'CA') continue; const ch = l[21]; if (chain === null) chain = ch; if (ch !== chain) continue; out.push({ x: +l.slice(30, 38), y: +l.slice(38, 46), z: +l.slice(46, 54), b: +l.slice(60, 66) }); } return out; }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  function contactMap(ca, cutoff) { cutoff = cutoff || 8; const n = ca.length, m = []; for (let i = 0; i < n; i++) { m[i] = new Uint8Array(n); for (let j = 0; j < n; j++) if (Math.abs(i - j) >= 3 && dist(ca[i], ca[j]) <= cutoff) m[i][j] = 1; } return m; }
  // Compare two contact maps of equal length. Distances are independent of how the structures are turned, so no alignment is needed.
  function compareMaps(a, b) { const n = a.length; let both = 0, onlyA = 0, onlyB = 0; const perRes = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const x = a[i][j], y = b[i][j]; if (x && y) both++; else if (x) { onlyA++; perRes[i]++; perRes[j]++; } else if (y) { onlyB++; perRes[i]++; perRes[j]++; } } const tot = both + onlyA + onlyB; return { both, onlyA, onlyB, similarity: tot ? both / tot : 1, perRes }; }
  // Root-mean-square difference of the two distance matrices (Å): a superposition-free measure of how different the folds are.
  function distanceRmsd(a, b) { const n = Math.min(a.length, b.length); let s = 0, c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = dist(a[i], a[j]) - dist(b[i], b[j]); s += d * d; c++; } return c ? Math.sqrt(s / c) : 0; }
  // Gene tree (Ensembl JSON) -> drawable layout. Leaves are genes; a node of type "duplication" marks where a gene was copied.
  function fromEnsembl(n) {
    if (n.children && n.children.length) return { len: n.branch_length || 0, dup: !!(n.events && /duplication/.test(n.events.type || '')), children: n.children.map(fromEnsembl) };
    const t = n.taxonomy || {}, sq = n.sequence || {}, nm = (t.common_name || t.scientific_name || '').replace(/ reference.*$/i, '').replace(/^.* - \((.*)\)$/, '$1');
    return { len: n.branch_length || 0, label: nm + (sq.name ? ' · ' + sq.name.replace(/-\d+$/, '') : ''), sci: t.scientific_name || '', leaf: true };
  }
  function layoutTree(root) {
    let row = 0, maxX = 0; const nodes = [], edges = [];
    (function place(n, x) { n.x = x + (n.len || 0); maxX = Math.max(maxX, n.x); if (n.leaf) { n.y = row++; } else { n.children.forEach(c => place(c, n.x)); n.y = (n.children[0].y + n.children[n.children.length - 1].y) / 2; } nodes.push(n); })(root, 0);
    nodes.forEach(n => { if (!n.leaf) { edges.push([n.x, n.children[0].y, n.x, n.children[n.children.length - 1].y]); n.children.forEach(c => edges.push([n.x, c.y, c.x, c.y])); } });
    return { nodes, edges, rows: row, maxX };
  }
  const api = { fromEnsembl, layoutTree, AA, NAME, blosum, assess, hydropathy, parseCA, contactMap, compareMaps, distanceRmsd };
  root.GL_PROT = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
