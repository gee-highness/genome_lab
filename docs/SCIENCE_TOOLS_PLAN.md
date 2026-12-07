# Plan: what the new scientific connectors unlock

Standing rule for everything below (from the owner): **offline first, on every device.** Everything ships inside the app and works with no network. Online is only for (a) updating data, (b) downloading optional extras, never for the app to function.

## 1. What was found (probed this session)
The Claude app now offers four science connectors. They are tools for the assistant (me), not code that ships in Genome Lab. Probe results:

| Connector | Data | Probe result | Use |
|---|---|---|---|
| ClinicalTrials.gov | trials by condition, drug, sponsor, place; eligibility; endpoints | Worked (sickle cell near South Africa: 9 trials with phase, sponsor, status, sites) | Build-time research and an offline "trials snapshot" |
| PubMed | article search, metadata, related articles, copyright/open-access status, links from articles to genes and proteins | Worked (368 hits for sickle cell and malaria) | Citations for every lesson, "Read more" links, open-access check |
| ChEMBL | compounds, targets, mechanism, bioactivity (IC50), drug-likeness | Flaky: two 500 errors and two timeouts through the connector | Retry later; the app already has its own ChEMBL client, so the app does not depend on the connector |
| bioRxiv/medRxiv | preprints by date and category only (no keyword search) | Timed out once | Low value; "recent research" feed at most, labelled not peer reviewed |

Not yet verified: whether the app's own code can reach the same public APIs from a user's device (ClinicalTrials.gov v2, NCBI E-utilities, Europe PMC). My direct network check was stopped, so this stays a task before any code is written.

## 2. Principles
1. **Offline first.** Each feature has a bundled snapshot in the installer (compressed, versioned, dated on screen). No feature may show an empty screen offline.
2. **Update packs.** One optional download ("Evidence pack", a few MB) refreshes trials, literature links and drug data, signed by checksum, installable from a file (USB, WhatsApp, school server) as well as online.
3. **Label everything:** source, date fetched, "reference data, not advice". Trials are shown as information, never as a recommendation to join.
4. **Safety unchanged.** No patient-specific matching, no medical advice, fictional profiles only, public data only, no drug design. Eligibility search is shown as "how trial criteria are written", not as a screen for a real person.
5. **Licences.** ClinicalTrials.gov is public domain (cite). PubMed: store titles, authors, DOI and links only; no abstracts unless the copyright check shows open access (CC BY). Preprints: link only, flagged "not peer reviewed".

## 3. New features
**A. Evidence behind every lesson (PubMed).** Each of the 21 lessons and each lab gets 2 to 4 vetted references (title, year, DOI) plus a "why scientists believe this" box. Built once with the connector, stored in `data/evidence/refs.json`, works offline; the update pack can refresh it. Open-access flag and licence recorded with the copyright check.

**B. Real trials explorer (ClinicalTrials.gov).** New Medicine sub-tab "Trials for this condition": phase, status, sponsor, sites, endpoints, and a plain-language "how a trial works" lesson (phases, placebo, endpoints, why trials are registered). Bundled snapshot for the conditions the app covers (sickle cell, cancers in the Cancer lab, TB, HIV, malaria, diabetes, hypertension), with a map of sites in Africa, since Eswatini and southern Africa are the first market. New lesson "From lab to medicine" for syllabus topics on biotechnology and ethics.

**C. Variant-to-Drug story (ChEMBL, already in the app).** Extend the Medicine tab: gene, protein, drug that binds it, mechanism, potency bar, and drug-likeness (Lipinski) card for approved drugs. Add a "lock and key" link to the Enzyme lab and a "why this drug and not that one" comparison. Bundle the top targets' mechanism data in the offline snapshot. Retry the connector for new data; the app's own client stays the source.

**D. Pharmacogenomics concept cards.** Gene-drug pairs taught as concepts (for example CYP2D6 and slow or fast metabolism; warfarin and CYP2C9) using ChEMBL ADMET targets and PubMed references. Concept only, no personal dosing.

**E. Literature-linked gene pages.** In the Gene lab, a "Research on this gene" panel from PubMed gene links (`pubmed_gene`), offline from the bundle, refreshed by the update pack. Titles, years, DOIs, open-access badge.

**F. Counselling cases and exam practice from real science.** New fictional genetic-counselling cases and exam-style questions that cite a real study (cited, written fresh, not copied). Link to the Cross, Pedigree and Hardy-Weinberg labs.

**G. Teacher tools.** "Research report" worksheet: pick a gene, see the structure, variants, drugs, trials and papers on one printable page (HTML to PDF, works offline). Pairs with the Learn tab export.

**H. Preprint feed (optional, low priority).** "New research this month" by category, update pack only, always labelled not peer reviewed. Skipped if the connector stays unreliable.

## 4. Upgrades to existing features
| Existing | Upgrade |
|---|---|
| Learn tab | References and "why scientists believe this" per lesson; open-access links |
| Cancer lab | Trials for the selected cancer; drug targets for the top mutated genes |
| Medicine tab | Mechanism, potency and drug-likeness cards; trials; pharmacogenomics concepts |
| Gene lab | Research panel with papers for the gene |
| Selection and sickle lessons | Real malaria-protection papers and current sickle cell trials |
| Offline mode | One "Evidence pack" manager: version, date, size, import from file, check for updates |
| Website and README | A "what data is inside" page with licences and dates |

## 5. Offline and update design (all devices)
- **Snapshot in the installer:** `crates/genome-data/data/offline/` (already 219 gzip files, 1.1 MB) plus new `data/evidence/` (refs, trials, drug cards). Target: whole snapshot under 10 MB.
- **Update pack format:** one zip with `manifest.json` (version, date, sources, SHA-256 per file) and the same file layout. Apply by file import or online download; verify checksums; keep the previous pack for rollback.
- **Android, iOS, desktop, web (PWA):** same pack; PWA stores it in IndexedDB; service worker precaches the app shell. Works from a USB stick or school server with no internet.
- **Stale data rules:** show "data from <date>" on every evidence card; never block when old.
- **Network use:** only on explicit "Check for updates" or when the user opts in to automatic checks on Wi-Fi.

## 6. Build order
1. Finish what is in progress: bundle Tree-lab sequences (edit to `examples/bundle.rs` is written but not yet run; run `BUNDLE_REUSE=1 cargo run -p genome-data --example bundle --release`, then test the Tree lab offline).
2. Verify the app's own access to ClinicalTrials.gov v2, NCBI E-utilities and Europe PMC (small `genome-data` clients, with tests and recorded fixtures).
3. Evidence pack format, importer, version and date display (A/E base).
4. A: references for the 21 lessons (connector), then UI.
5. B: Trials explorer and "From lab to medicine" lesson.
6. C and D: Medicine upgrades and pharmacogenomics cards.
7. F, G: cases, exam practice, research-report worksheet.
8. E, H as time allows.
9. Offline test on every screen (network cut), screenshots reviewed, then update docs and website.

## 7. Risks
- ChEMBL connector instability: keep the app's own client; treat the connector as research help only.
- Medical-advice risk on trials: wording review, no personal matching, always "information only".
- Licensing of article text: metadata and links only unless open access.
- Data staleness: dates on screen, update pack, no feature depends on freshness.
- Size growth: cap per-pack size; split optional packs (trials, references, drugs).
