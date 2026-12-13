// Checks the protein-tools maths. Run: node scripts/test_protein.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../apps/desktop/ui/protein-tools.js');
// BLOSUM62 is symmetric with the known diagonal and a few known entries
for (const a of P.AA) for (const b of P.AA) assert.equal(P.blosum(a, b), P.blosum(b, a), a + b);
assert.equal(P.blosum('W', 'W'), 11); assert.equal(P.blosum('A', 'A'), 4); assert.equal(P.blosum('I', 'V'), 3); assert.equal(P.blosum('W', 'D'), -4);
// sickle-cell change E to V at a strongly conserved site is flagged; a conservative I to V in a variable place is not
const sickle = P.assess('E', 'V', 0.95), mild = P.assess('I', 'V', 0.3);
assert.equal(sickle.level, 'likely to matter'); assert.equal(mild.level, 'probably tolerated'); assert.ok(sickle.score > mild.score);
assert.equal(P.assess('A', 'A').same, true); assert.throws(() => P.assess('A', 'Z'));
assert.equal(P.assess('P', 'L', null).reasons.some(r => r.includes('Proline')), true);
// hydropathy: a leucine run is hydrophobic, a lysine run hydrophilic
const hp = P.hydropathy('LLLLLLLLLKKKKKKKKK', 5); assert.ok(hp[3] > 3 && hp[14] < -3);
// contact maps from a made-up straight chain and the same chain turned: identical contacts, distance-RMSD 0
const line = Array.from({ length: 12 }, (_, i) => ({ x: i * 3.8, y: 0, z: 0 })), turned = line.map(p => ({ x: p.y, y: p.x, z: p.z }));
const ca = line.map((p, i) => 'ATOM  ' + String(i + 1).padStart(5) + '  CA  ALA A' + String(i + 1).padStart(4) + '    ' + p.x.toFixed(3).padStart(8) + p.y.toFixed(3).padStart(8) + p.z.toFixed(3).padStart(8) + '  1.00 90.00           C').join('\n') + '\nENDMDL\nATOM      1  CA  ALA B   1       0.000   0.000   0.000  1.00 50.00           C';
const parsed = P.parseCA(ca); assert.equal(parsed.length, 12); assert.equal(parsed[2].x, 7.6);
assert.deepEqual(P.compareMaps(P.contactMap(line), P.contactMap(turned)).similarity, 1); assert.ok(P.distanceRmsd(line, turned) < 1e-9);
// a bent chain differs
const bent = line.map((p, i) => i < 6 ? p : { x: (11 - i) * 3.8 + 3.8, y: 5, z: 0 }); // a hairpin folded back on itself
const cmp = P.compareMaps(P.contactMap(line), P.contactMap(bent)); assert.ok(cmp.similarity < 1 && P.distanceRmsd(line, bent) > 1);
// gene tree layout: a duplication splits two genes, one of which then splits into human and mouse
const tree = { branch_length: 0, events: { type: 'duplication' }, children: [{ branch_length: 0.2, taxonomy: { common_name: 'Human' }, sequence: { name: 'TP53-201' }, children: [] }, { branch_length: 0.1, events: { type: 'speciation' }, children: [{ branch_length: 0.1, taxonomy: { common_name: 'Human' }, sequence: { name: 'TP63-203' } }, { branch_length: 0.3, taxonomy: { common_name: 'Mouse reference strain' }, sequence: { name: 'Trp63-201' } }] }] };
const root = P.fromEnsembl(tree), L = P.layoutTree(root);
assert.equal(root.dup, true); assert.equal(L.rows, 3); assert.ok(Math.abs(L.maxX - 0.4) < 1e-9); assert.equal(L.nodes.filter(n => n.leaf).map(n => n.label).join('|'), 'Human · TP53|Human · TP63|Mouse reference strain · Trp63'.replace('reference strain ', ''));
console.log('protein tools OK');
