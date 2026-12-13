// Checks the cell-model invariants: a weaker gene gives a worse outcome, normal genotypes stay healthy, outputs are finite.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const M = createRequire(import.meta.url)('../apps/desktop/ui/cell-model.js');
const get = (m, g, e) => M[m].sim(M[m].geno.find(x => x[0] === g)[2], e);
// PKU: Phe rises as activity falls; a low-Phe diet rescues the PKU genotype
assert.ok(get('pah', 'normal', 100).final < get('pah', 'carrier', 100).final);
assert.ok(get('pah', 'carrier', 100).final < get('pah', 'pku', 100).final);
assert.equal(get('pah', 'normal', 100).level, 'ok');
assert.equal(get('pah', 'pku', 100).level, 'high');
assert.ok(get('pah', 'pku', 20).final < get('pah', 'pku', 100).final / 3);
// Lactase: more milk, more reaches the colon, only without lactase
assert.ok(get('lct', 'nonpersist', 4).final > get('lct', 'nonpersist', 1).final);
assert.ok(get('lct', 'persist', 4).final < get('lct', 'nonpersist', 4).final / 3);
// Sickle: low oxygen sickles SS far more than AS; AA never
assert.ok(get('hbb', 'ss', 40).final > 60 && get('hbb', 'as', 40).final < 25 && get('hbb', 'aa', 20).final < 1);
assert.ok(get('hbb', 'ss', 90).final < get('hbb', 'ss', 40).final);
const w = M.hbb.fitness(true), q = M.hbb.equilibrium(w);
assert.ok(q > 0.05 && q < 0.5, 'malaria keeps the sickle allele at a stable middle frequency'); assert.equal(M.hbb.equilibrium(M.hbb.fitness(false)), 0);
// CFTR: fewer channels, thinner liquid; helping channels raises it
assert.ok(get('cftr', 'wt', 0).final > get('cftr', 'carrier', 0).final && get('cftr', 'carrier', 0).final > get('cftr', 'cf', 0).final);
assert.ok(get('cftr', 'cf', 100).final > get('cftr', 'cf', 0).final);
for (const m of Object.values(M)) for (const g of m.geno) { const r = m.sim(g[2], m.env.val); assert.ok(r.ys.every(Number.isFinite) && r.final >= 0); }
console.log('cell model OK');
