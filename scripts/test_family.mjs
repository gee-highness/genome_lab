// Family mode checks: time maths, status rules, marks, and that every lab has a checkpoint.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const req = createRequire(import.meta.url), F = req('../apps/desktop/ui/family-core.js');
const day = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime(), NOW = day(2026, 12, 13);
const labs = [{ id: 'dna', title: 'DNA' }, { id: 'hw', title: 'HW' }, { id: 'lac', title: 'Lac' }];
// no activity: not started
let r = F.report({ labs }, NOW); assert.equal(r.status.level, 'none'); assert.equal(r.streak, 0); assert.ok(r.labs.every(l => l.status === 'not started'));
// 5 active days of 15 minutes: on track, streak, status per lab
let act = {}; for (const d of [9, 10, 11, 12, 13]) { F.track(act, 'lab:dna', 600, day(2026, 12, d)); F.track(act, 'learn', 300, day(2026, 12, d)); }
F.opened(act, 'dna', NOW); F.opened(act, 'hw', NOW); F.track(act, 'lab:hw', 90, NOW);
r = F.report({ labs, activity: act, goal: 60, checkpoints: { dna: { best: 2, of: 2, attempts: 1 }, hw: { best: 1, of: 2, attempts: 2 } }, progress: { dna: { right: 3, of: 4 }, 'nsc:x': { right: 9, of: 20 } }, games: { codon: 8 } }, NOW);
assert.equal(r.week.activeDays, 5); assert.equal(r.streak, 5); assert.equal(r.status.level, 'on');
assert.equal(r.week.minutes, 77); // 5 x 15 min + 1.5 min rounds per day sums to 5*15 + 2 = 77
assert.equal(r.labs.find(l => l.id === 'dna').status, 'mastered'); assert.equal(r.labs.find(l => l.id === 'hw').status, 'practised'); assert.equal(r.labs.find(l => l.id === 'lac').status, 'not started');
assert.deepEqual(r.strengths, ['DNA']); assert.ok(r.needsHelp.includes('HW') && r.needsHelp.includes('nsc:x'));
assert.equal(r.marks.lessons.pct, 75); assert.equal(r.marks.exams.pct, 45); assert.equal(r.marks.checkpoints.pct, 75); assert.equal(r.marks.games.pct, 80);
assert.equal(r.marks.overall, Math.round((75 + 45 + 75 + 80) / 4)); assert.equal(r.topLab, 'dna'); assert.ok(r.badges.includes('3-day streak') && r.badges.includes('First lab'));
// a quiet week; idle seconds under a minute do not make an active day
act = {}; F.track(act, 'lab:dna', 59, NOW); r = F.report({ labs, activity: act }, NOW); assert.equal(r.week.activeDays, 0); assert.equal(r.status.level, 'quiet');
act = {}; F.track(act, 'lab:dna', 1200, NOW); r = F.report({ labs, activity: act, goal: 60 }, NOW); assert.equal(r.status.level, 'quiet'); assert.equal(r.streak, 1);
// streak survives if today is empty but yesterday was active
act = {}; F.track(act, 'lab:dna', 120, day(2026, 12, 12)); F.track(act, 'lab:dna', 120, day(2026, 12, 11)); assert.equal(F.report({ labs, activity: act }, NOW).streak, 2);
// history is pruned to 120 days
act = {}; for (let i = 0; i < 150; i++) F.track(act, 'learn', 60, new Date(2026, 0, 1 + i).getTime()); assert.equal(Object.keys(act.days).length, 120);
// every lab in the source has a checkpoint with 2 questions of 4 options
const ui = new URL('../apps/desktop/ui/', import.meta.url), ids = new Set();
for (const f of readdirSync(ui).filter(f => /^labs\d*\.js$/.test(f))) for (const m of readFileSync(new URL(f, ui), 'utf8').matchAll(/\blab\('([a-z0-9]+)'/g)) ids.add(m[1]);
const CP = req('../apps/desktop/ui/checkpoints.js');
for (const id of ids) { const q = CP[id]; assert.ok(q && q.length === 2, 'lab ' + id + ' needs 2 checkpoint questions'); for (const [t, o] of q) { assert.ok(t.length > 10 && o.length === 4 && new Set(o).size === 4, id + ': bad question'); } }
for (const id of Object.keys(CP)) assert.ok(ids.has(id), 'checkpoint for unknown lab ' + id);
console.log('family mode OK (' + ids.size + ' labs with checkpoints)');
