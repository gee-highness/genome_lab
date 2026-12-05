# Build status (branch `build/full`)

The working checklist for the full build. `main` gets this branch only when every box that does not
need the owner's accounts is ticked and verified (tests, CI, and a real run of the app).
Legend: [x] done and verified · [ ] to do · [owner] needs the owner's accounts or devices.

## Platform and plumbing
- [x] HTTP client that works through proxies (ureq 3, system certificates, HTTPS_PROXY); live tests pass
- [ ] Three modes: Discover (children), Explore, Lab (scientists), switchable at any time
- [ ] Export (Lab): results as CSV and JSON, protein as FASTA, structures as PDB; no synthesis or ordering exports
- [ ] Reproducible runs: save and load a settings file (seed + every parameter)
- [ ] More languages: French and Portuguese, alongside English and Spanish
- [ ] Accessibility: keyboard controls for the 3D view, text description of each structure, screen-reader labels
- [ ] Android build in CI (Tauri mobile); [owner] iOS build needs a Mac and an Apple developer account
- [owner] Code signing (Windows, macOS), store listings, first tagged release

## Science
- [ ] Genome browser: chromosome map (real GRCh38 lengths) and the genes in any region, live from Ensembl
- [ ] Zoom journey: DNA → gene → protein → cell → tissue → organ → body, real scale at every step
- [ ] Factor cards: 30 or more, each with its mechanism and an evidence label
- [ ] Populations with many genes: several loci, recombination, selection, drift, migration between two areas
- [ ] Experiment designer: control vs treatment, replicates, parameter sweep, mean and 95% interval
- [ ] Variant-to-Fix: ClinVar significance for a variant, effect, shape change, and "what if this letter were corrected"
- [ ] Drug Discovery (education): known drugs for a target from ChEMBL, mechanism, phase; key-and-lock view; no design-for-harm
- [ ] Cancer Lab: real tumour mutation counts per position from cBioPortal (TCGA PanCancer), lollipop chart per gene and cancer type
- [ ] Lessons and challenges: short guided tasks for each mode

## Release gate
- [ ] All tests green on Windows, macOS and Linux; JS check; WASM; desktop check
- [ ] Every screen exercised in the real desktop app with screenshots reviewed
- [ ] Data and licence manifest complete; safety rules checked for every new module

## Offline (done on build/full)
- [x] Disk cache for every online source; stale-cache fallback when the network fails
- [x] Offline mode switch (desktop Data tab); clear message when something was never saved
- [x] Bundled snapshot (1.1 MB gz): AlphaFold structures for 10 genes, 32 cancer studies x TP53/KRAS/PTEN/BRCA1, ChEMBL and ClinVar lookups (regenerate: `cargo run -p genome-data --example bundle --release`)
- [x] Test: all bundled genes load structures, cancer and drug data with the network off
- Not offline by design: new species genes (Ensembl) and ESMFold shape prediction of a changed protein, until fetched once
