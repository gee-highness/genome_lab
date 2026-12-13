// Builds a checksummed content pack (same layout as the Evidence pack: format 1, sections with SHA-256).
// Usage: node scripts/make_content_pack.mjs <name> <version> <out.json> <section.json>...
// A section named "labs" holds declarative reading labs: {"labs":[{"id","title","syl","cards":[["heading","text"]]}]}. No code is ever run from a pack.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
const [name, version, out, ...files] = process.argv.slice(2);
if (!name || !version || !out || !files.length) { console.error('usage: make_content_pack.mjs <name> <version> <out.json> <section.json>...'); process.exit(1); }
const sections = files.map(f => { const text = JSON.stringify(JSON.parse(readFileSync(f, 'utf8'))); return { name: basename(f, '.json'), sha256: createHash('sha256').update(text).digest('hex'), text }; });
writeFileSync(out, JSON.stringify({ format: 1, kind: 'content', name, version, date: new Date().toISOString().slice(0, 10), sections }));
console.log(`Wrote ${out}: ${name} ${version}, ${sections.length} section(s)`);
