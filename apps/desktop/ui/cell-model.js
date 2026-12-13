// Cell model engine (L1/L3): small, honest teaching models where a gene change alters a pathway.
// Pure functions, no DOM, so scripts/test_cell_model.mjs can check them. Units are teaching units, not clinical values.
(function (root) {
  const run = (n, dt, y0, f, pick) => { // explicit Euler with small steps; f returns derivatives
    const xs = [0], ys = [pick(y0)]; let y = y0.slice(); const sub = 20;
    for (let i = 1; i <= n; i++) { for (let k = 0; k < sub; k++) { const d = f(y, (i - 1) * dt + k * dt / sub); y = y.map((v, j) => Math.max(0, v + d[j] * dt / sub)); } xs.push(i * dt); ys.push(pick(y)); }
    return { xs, ys, y };
  };
  const mm = (V, K, S) => V * S / (K + S);

  const M = {};
  // PKU: PAH turns phenylalanine (Phe) into tyrosine. Low activity: Phe builds up and spills into a side route.
  M.pah = { id: 'pah', gene: 'PAH', title: 'PKU: the enzyme that clears phenylalanine',
    geno: [['normal', 'Two working copies (R408 / R408)', 1], ['carrier', 'Carrier (one R408W copy)', 0.5], ['pku', 'PKU (two R408W copies)', 0.05]],
    env: { id: 'diet', label: 'Phenylalanine in the diet (% of a normal diet)', min: 0, max: 150, val: 100 },
    sim(a, diet) { const I = 40 * diet / 100, V = 200, K = 120, kalt = 0.02; const r = run(96, 1, [30], ([P]) => [I - mm(V * a, K, P) - kalt * P], y => y[0]);
      const P = r.y[0]; return { xs: r.xs, ys: r.ys, final: P, side: kalt * P, unit: 'µmol/L (teaching units)', level: P < 120 ? 'ok' : P < 600 ? 'raised' : 'high' }; } };
  // Lactase: LCT splits lactose; without it lactose reaches gut bacteria.
  M.lct = { id: 'lct', gene: 'LCT', title: 'Lactase: digesting the sugar in milk',
    geno: [['infant', 'Baby (lactase switched on)', 1], ['persist', 'Adult, lactase persistence (−13910 T allele)', 1], ['nonpersist', 'Adult, lactase non-persistence', 0.1]],
    env: { id: 'milk', label: 'Milk drunk (cups, about 12 g lactose each)', min: 0, max: 6, val: 2, step: 0.5 },
    sim(a, cups) { const L0 = 12 * cups, V = 150, K = 10, kt = 0.35; let und = 0; const r = run(12, 0.5, [L0], ([L]) => { und += 0; return [-mm(V * a, K, L) - kt * L]; }, y => y[0]);
      // undigested lactose passing to the colon = integral of kt*L
      for (let i = 0; i < r.ys.length - 1; i++) und += kt * (r.ys[i] + r.ys[i + 1]) / 2 * 0.5; return { xs: r.xs, ys: r.ys, final: und, unit: 'g lactose reaching the colon', level: und < 3 ? 'ok' : und < 8 ? 'raised' : 'high' }; } };
  // Sickle: HbS polymerises when oxygen is low; sickled share depends on how much of the haemoglobin is HbS.
  M.hbb = { id: 'hbb', gene: 'HBB', title: 'Sickle haemoglobin: oxygen, polymers and shape',
    geno: [['aa', 'HbA / HbA (no sickle gene)', 0], ['as', 'Carrier HbA / HbS (sickle trait)', 0.4], ['ss', 'Sickle cell disease HbS / HbS', 0.95]],
    env: { id: 'o2', label: 'Oxygen saturation in the blood (%)', min: 20, max: 100, val: 40 },
    sim(f, o2) { const K = 0.4, n = 4, tau = 1.5, hill = x => Math.pow(x, n) / (Math.pow(x, n) + Math.pow(K, n));
      const r = run(24, 0.5, [0], ([S], t) => { const o = t < 3 ? 95 : o2; return [(hill(f * (1 - o / 100)) - S) / tau]; }, y => y[0] * 100);
      return { xs: r.xs, ys: r.ys, final: r.y[0] * 100, unit: '% of red cells sickled', level: r.y[0] < 0.05 ? 'ok' : r.y[0] < 0.3 ? 'raised' : 'high' }; },
    // L3: malaria changes which genotype survives best (heterozygote advantage). Fitness values are teaching numbers.
    fitness(malaria) { return malaria ? { aa: 0.85, as: 1.0, ss: 0.2 } : { aa: 1.0, as: 0.98, ss: 0.2 }; },
    equilibrium(w) { return w.as <= w.aa ? 0 : (w.as - w.aa) / ((w.as - w.aa) + (w.as - w.ss)); } };
  // CFTR: a chloride channel on the cell surface sets how much water lines the airway.
  M.cftr = { id: 'cftr', gene: 'CFTR', title: 'CFTR: a chloride channel and the airway surface liquid',
    geno: [['wt', 'Two working copies', 1], ['carrier', 'Carrier (one F508del copy)', 0.5], ['cf', 'Cystic fibrosis (F508del / F508del)', 0.02]],
    env: { id: 'mod', label: 'Idea: share of misfolded channels helped to reach the surface (%)', min: 0, max: 100, val: 0 },
    sim(c, mod) { const ce = c + (1 - c) * (mod / 100) * 0.5, p = 1; const r = run(48, 0.5, [5], ([H]) => [0.14 * (3 + 4 * ce * p - H)], y => y[0]);
      const H = r.y[0]; return { xs: r.xs, ys: r.ys, final: H, unit: 'µm of liquid lining the airway (teaching units)', level: H > 6 ? 'ok' : H > 4.5 ? 'raised' : 'high', channels: ce }; } };
  root.GL_CELL = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
