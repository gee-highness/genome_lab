// Builds the Evidence pack: one JSON file with versioned, checksummed sections.
// Usage: node scripts/make_evidence_pack.mjs [version] [out]   (default out: crates/genome-data/data/evidence/pack.json)
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'crates/genome-data/data/evidence/src');
const date = new Date().toISOString().slice(0, 10);
const version = process.argv[2] || date.replace(/-/g, '.');
const out = process.argv[3] || join(root, 'crates/genome-data/data/evidence/pack.json');
const SOURCE = { refs: 'PubMed (NCBI)', trials: 'ClinicalTrials.gov (NIH/NLM)', drugs: 'ChEMBL (EMBL-EBI)' };
const sections = readdirSync(src).filter(f => f.endsWith('.json')).sort().map(f => {
  const text = JSON.stringify(JSON.parse(readFileSync(join(src, f), 'utf8')));
  return { name: f.replace(/\.json$/, ''), sha256: createHash('sha256').update(text).digest('hex'), text };
});
const pack = { format: 1, version, date, sources: [...new Set(sections.map(s => SOURCE[s.name]).filter(Boolean))], sections };
writeFileSync(out, JSON.stringify(pack));
console.log(`Wrote ${out}: version ${version}, ${sections.length} section(s), ${JSON.stringify(pack).length} bytes`);
