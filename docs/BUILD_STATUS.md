# Build status (branch `build/full`)

The working checklist for the full build. `main` gets this branch only when every box that does not
need the owner's accounts is ticked and verified (tests, CI, and a real run of the app).
Legend: [x] done and verified · [ ] to do · [owner] needs the owner's accounts or devices.

## Platform and plumbing
- [x] HTTP client that works through proxies (ureq 3, system certificates, HTTPS_PROXY); live tests pass
- [x] Three modes: Discover (children), Explore, Lab (scientists), switchable at any time
- [x] Export (Lab): results as CSV and JSON, protein as FASTA, structures as PDB; no synthesis or ordering exports
- [x] Reproducible runs: save and load a settings file (seed + every parameter)
- [x] More languages: French and Portuguese, alongside English and Spanish
- [~] Accessibility (axe-core clean; keyboard 3D controls and real screen-reader tests still to do): keyboard controls for the 3D view, text description of each structure, screen-reader labels
- [~] Android build: manual workflow added, unverified; [owner] iOS build needs a Mac and an Apple developer account
- [owner] Code signing (Windows, macOS), store listings, first tagged release

## Science
- [~] Genome map lab: real GRCh38 lengths and bundled gene loci done; live browsing of any region not built
- [x] Zoom journey: DNA → gene → protein → cell → tissue → organ → body, real scale at every step
- [x] Factor cards: 30 or more, each with its mechanism and an evidence label
- [x] Populations with many genes: several loci, recombination, selection, drift, migration between two areas
- [x] Experiment designer: control vs treatment, replicates, parameter sweep, mean and 95% interval
- [x] Variant-to-Fix lab (ClinVar labels in Medicine tab): ClinVar significance for a variant, effect, shape change, and "what if this letter were corrected"
- [x] Drug Discovery (education): known drugs for a target from ChEMBL, mechanism, phase; key-and-lock view; no design-for-harm
- [x] Cancer Lab: real tumour mutation counts per position from cBioPortal (TCGA PanCancer), lollipop chart per gene and cancer type
- [x] Lessons and challenges: short guided tasks for each mode

## Release gate
- [ ] All tests green on Windows, macOS and Linux; JS check; WASM; desktop check
- [ ] Every screen exercised in the real desktop app with screenshots reviewed
- [ ] Data and licence manifest complete; safety rules checked for every new module

## Offline (done on build/full)
- [x] Disk cache for every online source; stale-cache fallback when the network fails
- [x] Offline mode switch (desktop Data tab); clear message when something was never saved
- [x] Bundled snapshot (1.7 MB gz): AlphaFold structures for 10 genes, 32 cancer studies x TP53/KRAS/PTEN/BRCA1, ChEMBL and ClinVar lookups (regenerate: `cargo run -p genome-data --example bundle --release`)
- [x] Test: all bundled genes load structures, cancer and drug data with the network off
- Not offline by design: new species genes (Ensembl) and ESMFold shape prediction of a changed protein, until fetched once

## Curriculum and schools (from docs/UPDATED_PLAN.md, sections 4.2 and 4.3)
- [x] Cross lab: Punnett squares, sex inheritance, ABO codominance, sex linkage, chi-square (pedigree view still to do, TODO C1)
- [x] DNA builder and cell division (mitosis vs meiosis)
- [x] Variation lab (continuous vs discontinuous)
- [x] Population scenarios: sickle cell and malaria, MDR-TB and antibiotic courses, HIV adherence, artificial selection
- [x] Insulin / genetic engineering story and GMO card; lock-and-key and enzyme temperature/pH view
- [x] Lessons (26) and quiz questions per syllabus tag; NSC-style exam practice (11 questions); evidence references per lesson
- [x] Investigation planner lab; teacher tools, printable worksheets and guides (D5, D6, D7)
- [x] Syllabus genes TYR, F8, OPN1LW bundled and UniProt-checked (ABO dropped: Ensembl canonical CDS does not match UniProt P16442; any gene still works online); snapshot regenerated (13 genes)
- [ ] siSwati glossary and interface ([owner] native-speaker review)
- [x] Low-end, classroom and kiosk modes; PWA; offline install guide. [ ] Android APK (workflow unverified); signed installers [owner]
- [ ] Learning Passport package (TODO E9) [owner] MoET contact
- [x] Offline snapshot: 333 files, 2.6 MB (structures, cancer, drugs, ClinVar, species trees); Evidence pack 2026.12.3 (44 references, trials snapshot)
