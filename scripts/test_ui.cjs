// Drives the built web app the way learners, parents and teachers do. Same file in Genome Lab and Geography Lab.
// Usage: build the web app, then: node scripts/test_ui.cjs   (needs playwright; add axe-core to include the accessibility scan)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const here = path.join(__dirname, '..'), GEO = fs.existsSync(here + '/ui/about.html'), root = here + (GEO ? '/dist' : '/site/app'), K = GEO ? 'geo' : 'gl';
const only = process.argv[2], MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
let axe = null; try { axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { }
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); });
const T = []; const test = (name, fn, opt) => { if (!only || name.includes(only)) T.push([name, fn, opt || {}]); };
const tab = async (p, n) => { await p.evaluate(n => document.querySelector(`[role=tab][data-tab=${n}]`).click(), n); await p.waitForTimeout(150); };
const setSel = (p, sel, v) => p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
const upload = (name, obj) => ({ name, mimeType: 'application/json', buffer: Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj)) });
const saved = async (p, click) => { const [d] = await Promise.all([p.waitForEvent('download'), click()]); return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), 'utf8') }; };

test('catalogue: opens on the list, search, empty result, open, switch, Back', async p => {
  assert.equal(await p.locator('#lab-home').isVisible(), true, 'catalogue first'); const n = await p.locator('.lablist button').count(); assert.ok(n >= 36, n + ' labs listed');
  await p.fill('#lab-find', GEO ? 'river' : 'gel'); const m = await p.locator('.lablist button').count(); assert.ok(m >= 1 && m < n, 'search narrows');
  await p.fill('#lab-find', 'zzzz'); assert.equal(await p.locator('.lablist button').count(), 0); assert.match(await p.locator('#lab-home').innerText(), /no lab/i);
  await p.fill('#lab-find', ''); await p.locator('.lablist button').first().click(); assert.equal(await p.locator('#lab-view').isVisible(), true); const t = await p.innerText('#lab-title'); assert.ok(t.length > 3);
  const ids = await p.$$eval('#lab-pick option', o => o.map(x => x.value)); await p.selectOption('#lab-pick', ids[5]); await p.waitForTimeout(150); assert.notEqual(await p.innerText('#lab-title'), t);
  await p.goBack(); await p.waitForTimeout(150); await p.goBack(); await p.waitForTimeout(150); assert.equal(await p.locator('#lab-home').isVisible(), true, 'Back returns to the list');
});
test('strip: counts labs tried', async p => {
  const n = async () => +(await p.locator('#lab-home .strip figcaption b').innerText()).split(' ')[0]; assert.equal(await n(), 0);
  for (const i of [0, 1, 2]) { const id = await p.$eval('#lab-pick', (s, i) => s.options[i].value, i); await p.evaluate(id => openLab(id), id); await p.waitForTimeout(120); await p.locator('#lab-body').click({ position: { x: 5, y: 5 } }); } await p.locator('.back').click(); await p.waitForTimeout(150); assert.equal(await n(), 3);
});
test('numbers: blank and out-of-range are corrected and explained', async p => {
  await p.evaluate(id => openLab(id), GEO ? 'warming' : 'popscenarios'); await p.waitForTimeout(300); const i = p.locator('#lab-body input[type=number]').first();
  for (const v of ['', '-99999', '99999999']) { await i.fill(v); await i.dispatchEvent('change'); if (!GEO) await p.locator('#lab-body button.primary').first().click(); await p.waitForTimeout(250); assert.equal(await i.getAttribute('aria-invalid'), 'true', 'marked for ' + v); assert.match(await p.locator('#lab-body .fix').first().innerText(), /using/i); assert.doesNotMatch(await p.innerText('#lab-body'), /NaN|Infinity|undefined/); }
});
test('checkpoint: answers are marked and saved', async p => {
  await p.evaluate(id => openLab(id), GEO ? 'coords' : 'dna'); await p.waitForTimeout(250); await p.locator('#cp-box summary').click();
  for (let k = 0; k < 2; k++) { const g = p.locator('#cp-box .opt:not([disabled])'); if (await g.count()) await g.first().click(); await p.waitForTimeout(80); const chk = p.locator('#cp-box button:not(.opt)'); if (await chk.count()) await chk.first().click().catch(() => { }); await p.waitForTimeout(80); }
  if (await p.locator('#cp-box input[type=radio]').count()) { for (const f of await p.locator('#cp-box fieldset').all()) await f.locator('input').first().check(); await p.locator('#cp-box button').first().click(); }
  await p.waitForTimeout(150); const s = await p.evaluate(k => JSON.parse(localStorage.getItem(k + '-checkpoints') || '{}'), K); assert.ok(Object.values(s).some(c => c.attempts >= 1 && c.of === 2), 'checkpoint saved: ' + JSON.stringify(s));
});
test('learn: every lesson and exam opens; a quiz score is saved', async p => {
  await tab(p, 'learn'); await p.waitForTimeout(300); const list = p.locator(GEO ? '#pane-learn .learn-list button' : '#pane-learn .card>button'); const n = await list.count(), back = p.locator('#pane-learn button', { hasText: /^← |^Lessons$/ }).first(); assert.ok(n >= 8, n + ' lessons');
  for (let i = 0; i < n; i++) { await list.nth(i).click(); await p.waitForTimeout(40); assert.ok((await p.innerText('#pane-learn')).length > 200, 'lesson ' + i); await back.click(); await p.waitForTimeout(30); }
  await list.first().click(); for (let k = 0; k < 40; k++) { const o = p.locator('#pane-learn .opt:not([disabled]):not(.ok):not(.bad)'); if (GEO) { if (!await o.count()) { const b = p.locator('#pane-learn button', { hasText: /next|see my score/i }); if (await b.count()) { await b.first().click(); continue; } break; } await o.first().click(); } else { for (const f of await p.locator('#pane-learn fieldset').all()) if (await f.locator('.opt').count()) await f.locator('.opt').first().click(); break; } await p.waitForTimeout(40); }
  assert.ok(await p.evaluate(k => Object.keys(JSON.parse(localStorage.getItem(k + '-progress') || '{}')).length, K) >= 1, 'quiz score saved');
});
test('family: goal, PIN, report file out and in, CSV, print, delete', async p => {
  p.on('dialog', d => d.accept()); await p.evaluate(() => { window.print = () => { window.__printed = 1; }; }); await p.evaluate(id => openLab(id), GEO ? 'coords' : 'dna'); await tab(p, 'family'); const F = p.locator('#pane-family'), btn = t => F.locator('button', { hasText: t }).first();
  const rep = await saved(p, () => btn(/Save a report file/).click()); const j = JSON.parse(rep.text); assert.equal(j.format, K + '-family'); assert.ok(j.report.labs.length >= 36);
  await btn('Parent view').click(); await F.locator('summary', { hasText: 'Settings for this device' }).click(); await F.locator('[aria-label=Nickname]').fill('Test'); await F.locator('[aria-label="Weekly goal in minutes"]').fill('90'); await btn(/^Save$/).click(); assert.match(await F.innerText(), /of 90 min/);
  await F.locator('summary', { hasText: 'Settings for this device' }).click(); const pin = F.locator('input[type=password]'); await pin.fill('12'); await btn('Set PIN').click(); assert.match(await F.innerText(), /4 to 8 digits/); await pin.fill('2468'); await btn('Set PIN').click(); await p.waitForTimeout(250);
  await p.evaluate(() => sessionStorage.clear()); await tab(p, 'family'); await btn('Parent view').click(); assert.match(await F.innerText(), /Enter the parent PIN/); await F.locator('input[type=password]').fill('1111'); await btn(/^Open$/).click(); await p.waitForTimeout(200); assert.match(await F.innerText(), /not right/); await F.locator('input[type=password]').fill('2468'); await btn(/^Open$/).click(); await p.waitForTimeout(250); assert.match(await F.innerText(), /days active/);
  j.report.name = 'Child A'; await F.locator('input[type=file]').setInputFiles([upload('a.json', j)]); await p.waitForTimeout(250); await F.locator('select').selectOption('Child A'); assert.match(await F.innerText(), /Child A/); await F.locator('input[type=file]').setInputFiles([upload('bad.json', 'not json')]); await p.waitForTimeout(250); assert.match(await F.locator('[role=status]').allInnerTexts().then(a => a.join(' ')), /bad\.json|not|could/i);
  const csv = await saved(p, () => btn('Download CSV').click()); assert.match(csv.text, /^lab,status/); await btn('Print this report').click(); assert.equal(await p.evaluate(() => window.__printed), 1);
  if (!await btn('Delete all recorded activity').isVisible()) await F.locator('summary', { hasText: 'Settings for this device' }).click(); await btn('Delete all recorded activity').click(); await p.waitForTimeout(150); assert.equal(await p.evaluate(k => Object.keys((JSON.parse(localStorage.getItem(k + '-activity') || '{}')).labs || {}).length, K), 0);
});
test('keyboard: tabs move with arrows, Escape closes menus, focus is visible', async p => {
  await p.locator('#tabs [role=tab]').first().focus(); await p.keyboard.press('ArrowRight'); const f = await p.evaluate(() => document.activeElement.dataset.tab); assert.ok(f && f !== 'labs'); await p.keyboard.press('Enter'); assert.equal(await p.getAttribute(`[data-tab=${f}]`, 'aria-selected'), 'true');
  const o = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }); assert.ok(o, 'focus ring');
  if (!GEO) { const s = p.locator('.bar details summary').first(); await s.click(); await p.keyboard.press('Escape'); assert.equal(await p.locator('.bar details[open]').count(), 0); }
});
test('small phone: no sideways scroll, targets at least 44px, every tab', async p => {
  for (const t of await p.$$eval('[role=tab]', b => b.map(x => x.dataset.tab))) { await tab(p, t); const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('main button,main select,nav button')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 43).map(b => b.textContent.slice(0, 30)) })); assert.ok(r.over <= 0, t + ' scrolls sideways by ' + r.over); assert.deepEqual(r.small, [], t + ': small targets'); }
}, { width: 320, height: 640 });
if (GEO) {
  test('curriculum: switching changes the syllabus links', async p => { await p.evaluate(() => openLab('rivers')); const a = await p.innerText('#lab-syl'); await tab(p, 'settings'); await p.selectOption('#curr', 'caps'); await p.evaluate(() => openLab('rivers')); await p.waitForTimeout(150); assert.notEqual(await p.innerText('#lab-syl'), a); });
  test('teacher: set, open and complete an assignment; collect results', async p => {
    await p.evaluate(() => openLab('teacher')); await p.waitForTimeout(250); const B = p.locator('#lab-body'), btn = t => B.locator('button', { hasText: t }).first(); await btn('Save assignment file').click(); assert.match(await B.innerText(), /Choose at least one lab/); await B.locator('summary').first().click(); await B.locator('input[type=checkbox]').first().check();
    const a = await saved(p, () => btn('Save assignment file').click()); assert.equal(JSON.parse(a.text).format, 'geo-assignment'); await B.locator('[aria-label="Open an assignment file"]').setInputFiles(upload('a.json', a.text)); await p.waitForTimeout(150); assert.match(await B.innerText(), /Week 3 homework/);
    const r = await saved(p, () => btn('Save my results file').click()); assert.equal(JSON.parse(r.text).format, 'geo-results'); await B.locator('[aria-label="Open several results files"]').setInputFiles([upload('r.json', r.text)]); await p.waitForTimeout(150); assert.ok(await B.locator('table').count() >= 1, 'gradebook shown'); });
  test('inside an LMS (?scorm=1): one lab, no navigation, no promotion', async p => { assert.equal(await p.locator('header.bar').isVisible(), false); assert.equal(await p.locator('#lab-view').isVisible(), true); assert.equal(await p.locator('.back').count(), 0); assert.doesNotMatch(await p.innerText('body'), /Try GSS LMS/); }, { url: '/?scorm=1&lab=rivers&curr=caps' });
} else {
  test('settings: mode, display and language', async p => {
    const vis = () => p.$$eval('[role=tab]', b => b.filter(x => getComputedStyle(x).display !== 'none').length); await setSel(p, '#mode', 'discover'); const d = await vis(); await setSel(p, '#mode', 'lab'); assert.ok(await vis() > d, 'Lab mode shows more tabs');
    const disp = p.locator('.prefs select').last(), vals = await disp.locator('option').evaluateAll(o => o.map(x => x.value)); for (const v of vals) { await p.locator('.prefs summary').click(); await disp.selectOption(v); await p.keyboard.press('Escape'); await setSel(p, '#mode', 'explore'); assert.equal(await p.locator('header.bar').isVisible(), true, v); }
  });
  test('gene lab: change one letter and read the result', async p => { await tab(p, 'lab'); await p.waitForTimeout(500); await p.fill('#pos', '20'); await p.selectOption('#base', 'T'); await p.click('#go'); await p.waitForTimeout(400); assert.match(await p.innerText('#out'), /missense|E7V|E6V|Glu/i); assert.equal(await p.locator('#hotrow').isVisible(), false, 'empty hotspot list is hidden'); });
  test('other tools: factor, evolution, population, inheritance', async p => { await setSel(p, '#mode', 'lab'); await tab(p, 'lab'); await p.click('#runf'); await p.waitForTimeout(300); assert.ok((await p.innerText('#fout')).length > 20); await tab(p, 'evo'); await p.click('#evo-run'); await p.waitForTimeout(400); assert.equal(await p.locator('#evo-chart').isVisible(), true); await p.click('#p-run'); await p.waitForTimeout(500); assert.ok((await p.innerText('#p-out')).length > 20); await p.click('#x-run'); await p.waitForTimeout(1500); assert.ok((await p.innerText('#x-out')).length > 10); await tab(p, 'inherit'); await p.click('#i-run'); await p.waitForTimeout(300); assert.ok((await p.innerText('#i-out')).length > 10); });
}
test('offline: loads again with no network', async (p, ctx, base) => { await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 8000 }).catch(() => p.reload()); await p.waitForTimeout(1800); await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(900); assert.ok(await p.locator('.lablist button').count() >= 36); assert.ok(await p.evaluate(() => document.fonts.load('16px Atkinson').then(f => f.length)) >= 1, 'fonts offline'); await p.locator('.lablist button').nth(3).click(); await p.waitForTimeout(400); assert.ok((await p.innerText('#lab-body')).length > 100); }, { sw: true, net: true });
test('course: choose syllabus and grade, see topics, progress by topic in Family', async p => {
  await p.click('.course-pick button:has-text("Show my topics")'); assert.match(await p.innerText('.course-pick'), /Choose a syllabus first/);
  await p.selectOption('#course-syl', 'caps'); await p.selectOption('#course-grade', '12'); await p.fill('#lab-find', 'a'); assert.equal(await p.inputValue('#course-grade'), '12', 'search keeps the choice'); await p.fill('#lab-find', '');
  await p.click('.course-pick button:has-text("Show my topics")'); assert.match(await p.innerText('.course summary'), /CAPS, Grade 12: \d+ of \d+ topics here/);
  assert.ok(await p.locator('.courselist li').count() >= 8); await p.locator('.courselist button').first().click(); await p.waitForTimeout(400); assert.ok((await p.innerText('#lab-body')).length > 100);
  await p.locator('#lab-body button').first().click().catch(() => { }); await p.reload(); await p.waitForTimeout(800); assert.equal(await p.locator('.course-pick').count(), 0); assert.match(await p.innerText('.course summary'), /Grade 12/);
  await tab(p, 'family'); await p.waitForTimeout(300); assert.match(await p.innerText('.bytopic'), /Labs tried/i);
  await tab(p, 'labs'); if (await p.locator('.course summary:visible').count() === 0) await p.locator('[data-tab=labs]').click(); await p.click('.course summary'); await p.click('button:has-text("Change syllabus or grade")'); await p.selectOption('#course-syl', 'egcse'); await p.click('.course-pick button:has-text("Show my topics")'); assert.match(await p.innerText('.course summary'), /EGCSE, Form 4 and 5/);
});
test('course: "Not now" hides the question and can be undone', async p => {
  await p.click('.course-pick button:has-text("Not now")'); await p.reload(); await p.waitForTimeout(800); assert.equal(await p.locator('.course-pick').count(), 0); await p.click('button:has-text("Choose my syllabus and grade")'); assert.equal(await p.locator('.course-pick').count(), 1);
});
test('course: the plain-words note matches the lab that is open', async p => {
  if (GEO) return;
  await p.evaluate(() => { GSS_COURSE.set({ s: 'caps', g: '4' }); openLab('skeleton'); }); await p.waitForTimeout(400); assert.match(await p.innerText('#lab-plain'), /bones/);
  await p.evaluate(() => openLab('living')); await p.waitForTimeout(400); assert.equal(await p.innerText('#lab-plain'), '');
});
test('course: lessons and exam questions follow the grade', async p => {
  if (GEO) return;
  await p.evaluate(() => GSS_COURSE.set({ s: 'caps', g: '10' })); await tab(p, 'learn'); await p.waitForTimeout(400); const t = await p.innerText('#pane-learn');
  assert.match(t, /lessons for your grade/); assert.match(t, /Grade 10: /); assert.match(t, /Grade 10 · Cells/); assert.doesNotMatch(t, /Grade 12 · /);
  await p.uncheck('#learn-mine'); await p.waitForTimeout(200); assert.match(await p.innerText('#pane-learn'), /Grade 12 · /);
});
test('answers: the question stays and the right choice is marked', async p => {
  if (GEO) return;
  await p.evaluate(() => openLab('parts')); await p.waitForTimeout(300); await p.click('#lab-body button.opt:has-text("Stem")');
  const t = await p.innerText('#lab-body'); assert.match(t, /Takes in water/); assert.match(t, /Not quite: it is “Roots”/); assert.equal(await p.locator('#lab-body button.ok').innerText(), 'Roots');
  await p.click('#lab-body button:has-text("Next")'); assert.match(await p.innerText('#lab-body'), /2 of 4/);
});
test('report a mistake: on lab and learn pages, needs words, builds the email', async p => {
  await p.locator('#lab-home .lablist button').first().click(); await p.waitForTimeout(400);
  const box = p.locator('[data-pane=labs] .report'); await box.locator('summary').click(); await box.locator('.report-send').click(); assert.match(await box.innerText(), /Write what is wrong first/);
  await p.evaluate(() => { window.__mail = []; document.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.href.startsWith('mailto:')) { window.__mail.push(a.href); e.preventDefault(); } }, true); });
  await box.locator('textarea').fill('A number is wrong'); await box.locator('.report-send').click();
  const m = decodeURIComponent(await p.evaluate(() => window.__mail[0])); assert.match(m, /^mailto:g\.solutions\.squared@gmail\.com\?subject=/); assert.match(m, /A number is wrong/); assert.match(m, /Page: .+: .+/);
  await tab(p, 'learn'); assert.equal(await p.locator('[data-pane=learn] .report:visible').count(), 1);
});
if (axe) for (const scheme of ['light', 'dark']) test('axe (WCAG 2.1 A and AA): every tab and lab, ' + scheme, async p => {
  if (!GEO) await setSel(p, '#mode', 'lab'); await p.evaluate(axe); const bad = {}; const run = async w => { for (const v of await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'], resultTypes: ['violations'] }).then(r => r.violations.map(v => [v.id, v.nodes.length, v.nodes[0].html.slice(0, 160)])))) (bad[v[0]] = bad[v[0]] || { ex: v[2], where: [] }).where.push(w); };
  await run('home'); await p.evaluate(() => { GSS_COURSE.set({ s: 'caps', g: '12' }); KIT.home(); document.querySelector('.course').open = true; }); await run('home with topics'); for (const t of await p.$$eval('[role=tab]', b => b.map(x => x.dataset.tab))) { await tab(p, t); await p.waitForTimeout(200); await run(t); } for (const id of await p.$$eval('#lab-pick option', o => o.map(x => x.value))) { await p.evaluate(id => openLab(id), id); await p.waitForTimeout(120); await run('lab ' + id); } assert.deepEqual(bad, {});
}, { scheme, still: true });

srv.listen(0, async () => {
  const base = 'http://localhost:' + srv.address().port, b = await chromium.launch({ args: ['--no-sandbox'], executablePath: process.env.CHROMIUM || undefined }); let fail = 0; const q = [...T];
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const [name, fn, o] = q.shift(), ctx = await b.newContext({ viewport: { width: o.width || 1000, height: o.height || 900 }, colorScheme: o.scheme || 'light', reducedMotion: o.still ? 'reduce' : 'no-preference', serviceWorkers: o.sw ? 'allow' : 'block', acceptDownloads: true }), p = await ctx.newPage(), errs = []; p.setDefaultTimeout(6000); if (!o.net) await ctx.route(u => u.hostname !== 'localhost', r => r.abort()); p.on('pageerror', e => errs.push(e.message)); const t0 = Date.now();
    try { await p.goto(base + (o.url || '/')); await p.waitForTimeout(800); await fn(p, ctx, base); assert.deepEqual(errs, [], 'page errors'); console.log('ok   ' + name + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + String(e.message).slice(0, 1500).replace(/\n/g, '\n     ')); } await ctx.close(); } }));
  await b.close(); srv.close(); console.log(fail ? fail + ' of ' + T.length + ' failed' : 'all ' + T.length + ' UI tests passed'); process.exitCode = fail ? 1 : 0;
});
