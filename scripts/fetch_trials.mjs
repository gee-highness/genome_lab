// Build-time (online) fetch of the trials snapshot for the Evidence pack. Output: crates/genome-data/data/evidence/src/trials.json
// Source: ClinicalTrials.gov API v2 (public domain, NIH/NLM). Run, then: node scripts/make_evidence_pack.mjs <version>
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://clinicaltrials.gov/api/v2/studies';
const get = q => JSON.parse(execFileSync('curl', ['-s', '-m', '40', '--fail', `${BASE}?${q}`], { encoding: 'utf8', maxBuffer: 20e6 }));
const CONDITIONS = [
  ['sickle cell disease', 'Sickle cell disease'], ['breast cancer', 'Breast cancer'], ['lung cancer', 'Lung cancer'], ['colorectal cancer', 'Colorectal cancer'],
  ['cervical cancer', 'Cervical cancer'], ['prostate cancer', 'Prostate cancer'], ['tuberculosis', 'Tuberculosis'], ['HIV infections', 'HIV'],
  ['malaria', 'Malaria'], ['type 2 diabetes', 'Type 2 diabetes'], ['hypertension', 'High blood pressure'], ['hemophilia', 'Haemophilia'], ['cystic fibrosis', 'Cystic fibrosis'],
];
const FIELDS = 'NCTId,BriefTitle,OverallStatus,Phase,LeadSponsorName,EnrollmentCount,StartDate,InterventionName,StudyType';
const out = { source: 'ClinicalTrials.gov (NIH/NLM), public data', fetched: new Date().toISOString().slice(0, 10), note: 'Information only. Not a recommendation to join a trial and not medical advice.', conditions: [] };
for (const [q, label] of CONDITIONS) {
  const base = `query.cond=${encodeURIComponent(q)}&filter.overallStatus=RECRUITING&filter.advanced=${encodeURIComponent('AREA[StudyType]INTERVENTIONAL')}`;
  const total = get(`${base}&pageSize=1&countTotal=true`).totalCount;
  const za = get(`${base}&query.locn=${encodeURIComponent('South Africa')}&pageSize=1&countTotal=true`).totalCount;
  const sz = get(`${base}&query.locn=${encodeURIComponent('Eswatini OR Swaziland')}&pageSize=1&countTotal=true`).totalCount;
  const all = `query.cond=${encodeURIComponent(q)}&filter.advanced=${encodeURIComponent('AREA[StudyType]INTERVENTIONAL')}`;
  const everZa = get(`${all}&query.locn=${encodeURIComponent('South Africa')}&pageSize=1&countTotal=true`).totalCount;
  const everSz = get(`${all}&query.locn=${encodeURIComponent('Eswatini OR Swaziland')}&pageSize=1&countTotal=true`).totalCount;
  const list = get(`${base}&pageSize=12&fields=${FIELDS}&sort=${encodeURIComponent('StartDate:desc')}`).studies.map(s => {
    const p = s.protocolSection;
    return { nct: p.identificationModule.nctId, title: p.identificationModule.briefTitle, status: p.statusModule.overallStatus, phase: p.designModule?.phases || [], sponsor: p.sponsorCollaboratorsModule?.leadSponsor?.name || '', enrollment: p.designModule?.enrollmentInfo?.count ?? null, start: p.statusModule.startDateStruct?.date || '', interventions: (p.armsInterventionsModule?.interventions || []).slice(0, 3).map(i => i.name) };
  });
  out.conditions.push({ id: q, label, recruiting_total: total, recruiting_south_africa: za, recruiting_eswatini: sz, ever_south_africa: everZa, ever_eswatini: everSz, studies: list });
  console.log(label, total, 'ZA', za, 'SZ', sz, 'ever ZA', everZa, 'ever SZ', everSz, 'listed', list.length);
}
writeFileSync(join(root, 'crates/genome-data/data/evidence/src/trials.json'), JSON.stringify(out, null, 1));
