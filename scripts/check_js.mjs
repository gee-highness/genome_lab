// Syntax-check every inline <script> in the app and site pages, plus the site's .js files.
// A single stray quote once blanked the whole desktop UI; this catches that in CI.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const pages = ['apps/desktop/ui/index.html', 'site/index.html'];
const files = ['site', 'apps/desktop/ui'].flatMap(d => readdirSync(d).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`));
let bad = 0;
function check(code, where, module) {
  try { module ? new vm.SourceTextModule(code, { identifier: where }) : new vm.Script(code, { filename: where }); }
  catch (e) { bad++; console.error(`${where}: ${e.message}`); }
}
for (const p of pages) {
  const html = readFileSync(p, 'utf8');
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;
  let m, i = 0;
  while ((m = re.exec(html))) check(m[2], `${p} inline script #${++i}`, /type=["']module/.test(m[1]));
}
for (const f of files) { const c = readFileSync(f, 'utf8'); check(c, f, /^\s*(import|export)\b/m.test(c)); }
if (bad) process.exit(1);
console.log(`JS syntax OK (${pages.length} pages, ${files.length} files)`);
