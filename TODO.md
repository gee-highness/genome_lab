# Genome Lab: master to-do list

Last audit: 2026-12-09 (branch `build/full`). This file is the single tracker. Rules: offline first on every device; online only for updates and optional downloads; safety rules in `docs/UPDATED_PLAN.md` section 5; merge to `main` only when section Z is all ticked (owner items aside).
Legend: [x] done and verified · [ ] to do · [~] partly done · [owner] needs the owner's accounts, devices or people · [blocked] needs an input I do not have.

## Now: syllabus coverage (CAPS, IEB, EGCSE)
Plan and topic-by-topic list: `docs/COVERAGE_PLAN.md`. Update this section whenever an item starts, finishes or appears.

### Stage 0: easy to find and honest
- [x] Ask for syllabus and grade; show the topics covered, partly covered and missing
- [x] Progress by topic in the Family tab and printed report
- [x] Wording: only claim what the content covers
- [x] Age levels replaced by grade; "5 to 7" removed
- [x] Biology lessons and exam questions show grade and topic
- [ ] Geography: tag lessons and exam questions with grade and topic
- [ ] Separate Cambridge IGCSE 2027 topics from EGCSE

### Stage 1: finish EGCSE
- [x] Biology: every EGCSE topic has a lab (52 labs); new ones have a lesson and 3 questions
- [ ] A lesson and 3 exam-style questions for every topic

### Stage 2: finish CAPS and IEB Grades 10 to 12
- [x] Biology: tissues, skeleton, immunity, plant and animal diversity, population ecology, vertebrate reproduction, human evolution, chemistry of life, mitosis, senses (63 labs)
- [x] Biology: CAPS Grades 4 to 9 topic headings (69 labs; six simple activities for Grades 4 to 6)
- [x] Biology: history of life, gas exchange, Grade 5 and 6 activities (76 labs); 6 more Grade 12 exam questions for the timed paper
- [x] Biology: Grade 10 and 11 exam questions (one per topic)
- [ ] Biology: a teacher check of all new content [owner]
- [ ] Biology: a teacher check of every Grade 10 to 12 topic
- [ ] Practice papers in the current exam format
- [ ] Check the IEB assessment guidelines for anything beyond CAPS

### Stage 3: Grades 4 to 9
- [ ] Simpler versions of labs, new activities and lessons

### Stage 4: every user
- [ ] Real learners, parents and teachers; a screen reader; slow phones [owner]
- [ ] A biology and a geography teacher check the topic ratings [owner]

### Waiting on the owner
- [x] Self-review of biology and geography questions, lessons and biology lab text (not a teacher review)
- [x] Design check of the 39 new biology labs: 320px dark, 1280px light, blank and extreme values
- [ ] Confirm the report address `gssolutions@gmail.com` is ours
- [ ] Say yes to merging the working branch into main
- [ ] Sync the `gsolutionssquared/gss-lms` fork so the live site updates
- [ ] Publish Geography Lab installers (tag `geo-v0.0.2`), then re-tag `v0.0.2`

### Open design items (docs/CRITIQUE.md)
- [ ] Long introductions on phones; "reset this lab"; first-use guide; one way of updating; wide table; sliders

## Audit summary (what exists today)
- Rust workspace: genome-core (22 teaching modules), genome-data (7 live sources, offline cache and bundled snapshot, Evidence pack), genome-api (JSON gateway), genome-wasm, genome-cli. Tests, clippy and fmt pass locally.
- Desktop app (Tauri v2): Gene lab, Learn (26 lessons, 75 questions, 11 NSC-style exam questions, syllabus picker incl. South Africa), Inheritance (Cross lab), Labs (18), Evolution, Cancer, Medicine (variants, drugs, trials explorer), Data (offline, evidence pack, export).
- Offline: disk cache + bundled snapshot (333 files, 2.6 MB), Tree-lab sequences bundled, Evidence pack 2026.12.4 (49 PubMed refs for 25 lessons, trials for 13 conditions). Verified in the real app with the network cut.
- Website `site/` has the old demo only (no labs, lessons or trials). README, DATA_MANIFEST and BUILD_STATUS are out of date. A stale duplicate `data/offline/` sits at the repo root.
- CI runs only on `main` pushes and pull requests, so `build/full` has never been run on Windows, macOS or Linux CI.

## A. Housekeeping and truth
- [x] A1 Delete the stale root `data/offline/` duplicate (not referenced by code)
- [x] A2 Re-audit `docs/BUILD_STATUS.md`: some boxes were ticked in bulk; make every box match reality
- [x] A3 Update `README.md` (status, features, platforms, offline, evidence pack, how to run)
- [x] A4 Update `docs/DATA_MANIFEST.md`: ClinVar, cBioPortal, ChEMBL, ClinicalTrials.gov, PubMed references, Evidence pack, licences and fetch dates
- [x] A5 `CITATION.cff`: version, date, URL, keywords
- [x] A6 `PRIVACY.md`: nothing leaves the device unless the user fetches data; what is sent; progress stays local
- [x] A7 `CHANGELOG.md`
- [x] A8 `docs/TRANSLATING.md` (how to add a language, glossary rules, native-speaker review; no invented siSwati)
- [x] A9 Make CI run on `build/**` pushes and on demand; check the GitHub run results on all three OS

## B. Web app and PWA (website gets everything, works offline)
- [x] B1 Browser shim for the Tauri commands (`api` via WASM, evidence pack via fetch, offline stubs, clear message for desktop-only features)
- [x] B2 Build the full UI into `site/app/` (Learn, Labs, Cross, Trials, Exam practice, Evolution)
- [x] B3 Web manifest + service worker precache (installable, works with no network)
- [x] B4 Pages workflow builds WASM + app and runs a smoke test
- [x] B5 Website home page updated (features, screenshots, download, offline note)

## C. Science features still missing
- [x] C1 Pedigree lab draws family trees; Cross lab now links to it (a cross is not auto-converted to a tree)
- [x] C2 Genome map lab: real GRCh38.p14 chromosome lengths and gene loci from Ensembl (bundled), zoom, link to Gene lab (live region browsing still online-only: not built)
- [x] C3 Variant-to-Fix: "what if this letter were corrected" (protein before, mutant, corrected; ClinVar significance)
- [x] C4 Pharmacogenomics concept cards (gene-drug pairs; concept only, no dosing)
- [x] C5 Clinical-genetics counselling cases (fictional families; links to Cross, Pedigree, Hardy-Weinberg labs)
- [x] C6 Karyotype view (normal and trisomy 21, 18, 13, Turner, Klinefelter) as a lab
- [x] C7 Arabidopsis thaliana (Ensembl Plants, served by rest.ensembl.org) added; plant transcript ids fixed; FLC and FT verified live
- [x] C8 New labs carry evidence wording (illustrative picture, thought experiment, guideline-level evidence, fictional cases, reference data)

## D. Learning layer
- [ ] D1 Gr 4 to 11 content: the official CAPS documents were read in December 2026, so this is no longer blocked. See `docs/COVERAGE_PLAN.md`
- [~] D2 Hand-picked, PubMed-verified references added for kids, cells, sexrepro and trials (pack 2026.12.4); the chi-square lesson (unigen) still has none, as no suitable article was found
- [x] D3 Exam practice: timed mode and "build a paper" (random questions up to N marks)
- [x] D4 NSC-style bank: 25 questions, 162 marks (Gr 12 genetics, meiosis, evolution, DNA, skills)
- [x] D5 Investigation planner (Paper 3/4 and SBA skills): hypothesis, variables, table, graph, conclusion; saved locally
- [x] D6 Teacher tools: assignments by file (lesson set + due date), merge student result files into one gradebook CSV
- [x] D7 Printable worksheets and teacher guides (HTML to PDF) per lesson
- [x] D8 xAPI statements and SCORM 1.2 package builder (scripts/make_scorm.py; tested with a mock LMS API, not yet with a real LMS)
- [ ] D9 Translations: Learn and Labs strings in es/fr/pt; Afrikaans/isiZulu/isiXhosa/Sesotho/Setswana as community and native-speaker work [owner]
- [~] D10 siSwati and SA-language glossary template written (docs/glossary-template.csv, 38 terms, empty on purpose); [owner] native-speaker translation and review

## E. Reach and quality
- [~] E1 axe-core: 0 violations on all tabs/labs (light+dark); manual screen-reader, keyboard-3D testing still to do (needs real AT)
- [x] E2 Low-end mode (no 3D viewer, 2D summaries, fewer animations)
- [x] E3 Classroom/projector mode (large text, high contrast) and kiosk mode
- [x] E4 Dark mode and 360 px layouts checked on every tab and lab (no horizontal overflow, axe clean)
- [x] E5 Offline installer and USB guide (`docs/OFFLINE_INSTALL.md`), update-pack download page
- [x] E6 Python package wrapping the CLI JSON API + notebooks + sample datasets
- [~] E7 Android workflow added (manual run, experimental, unverified until run on GitHub; needs mobile Tauri setup)
- [x] E8 Video/image export of charts (PNG)
- [~] E9 Content bundle ready as SCORM zip + offline web app + guides; [owner] Learning Passport submission needs the MoET contact

## F. Release gate (section Z)
- [x] Z1 CI green on Windows, macOS, Linux, wasm, js, desktop-check and web (commit 1ad21ea; re-check at merge)
- [~] Z2 Web build (35 labs plus Family tab) opened with the network cut at 400 px wide: no errors, no overflow, axe 0 violations light and dark. Still to do on the owner's machine: the Tauri desktop window itself
- [x] Z3 Data and licence manifest lists every dataset incl. organism pack; new labs (cell model, where genes work, organisms, region, populations, medicine concepts, challenges, packs) carry concept-only wording, no dosing, no personal data, packs never run code
- [x] Z4 `build/full` and all later work merged to `main` (2026-12-13, owner approved); tag `v0.0.1` is the owner's step (see docs/RELEASING.md)

## H. Family mode (parent view; see docs/PARENT_MODE_PLAN.md)
- [x] H1 Activity tracker (active time per day and per lab, idle-aware) covering every lab and tab
- [x] H2 "Check what you learned" for every lab (2 questions each, all labs; test fails if a lab has none)
- [x] H3 Learner view "My progress": weekly goal, streak, badges, next steps, what is recorded
- [x] H4 Parent view: status, week and 14-day charts, per-lab table, marks, ways to help, goal, PIN
- [x] H5 Family report file (export/import, several children), print/PDF and CSV
- [ ] H6 Translations of Family mode strings (es/fr/pt; African languages [owner])
- [ ] H7 School-linked classes and LMS sync, parent e-mail digests [blocked: needs a server and a POPIA/GDPR review]

## Owner-only
- [owner] Tag `v0.0.1` from your machine (tag pushes are blocked here)
- [owner] Review/approve contributor PR #15
- [owner] iOS build and signing, store listings, code-signing certificates
- [owner] siSwati and other language reviewers; South African teacher/subject adviser review
- [owner] MoET contact and pilot schools; Zenodo DOI account
- [owner] Official CAPS documents (Gr 4 to 12) to unblock D1
- [x] Z-extra: 13 bundled genes (TYR, F8, OPN1LW added; ABO rejected by the UniProt check), snapshot rebuilt, all tests pass

## G. Comprehensive expansion (see docs/COMPREHENSIVE_PLAN.md)
- [x] G1 Gene library: 376 genes in 18 teaching groups (Ensembl GRCh38 + UniProt, CDS translated and checked), with function text, disease notes, PDB ids and source links. Structures stay online or in a later structures pack (AlphaFold files host is blocked in this build environment, so offline structures cover the 10 core genes only)
- [x] G2 Gene picker (376 genes) and the checksummed content-pack format (`scripts/make_content_pack.mjs`, verified on load, declarative only); gene groups themselves still ship inside the app, not as separate packs
- [x] G3 Region finder (any GRCh38 region, library genes only) added; small complete genomes done (E. coli K-12, yeast chr I, SARS-CoV-2, lambda, human mtDNA, HIV-1, a chloroplast; labs3.js, offline). Region browser for any human region still to do
- [x] G4 Offline comparison of 77 flagship genes across up to 39 species with conservation view (orthologs pack, Ensembl Compara) plus an online gene family tree for any human gene (Ensembl gene trees, 12 selectable species, duplications marked; tested live on TP53)
- [x] G5 Organism packs lab: 26 organisms in 5 groups (approximate sizes, linked to NCBI)
- [x] L1 Cell model lab (PAH, LCT, HBB, CFTR), L2 where genes work (10 genes, textbook level), L3 environment factors (diet, milk, oxygen, malaria selection); tested by scripts/test_cell_model.mjs
- [x] L4 Population scenarios lab (moth, lactase, bottleneck, founder, migration, custom); L5 nine medicine concept cards
- [~] P1 Age bands (5-7 to researcher) filter the labs, with plain-words intros for 13 labs for the youngest bands; P3 three challenge games done; P4 read-aloud (device voices) done, more languages need native speakers; [owner] P2 curricula verified with teachers
- [~] R1 Import own FASTA/VCF done (Your own sequences lab: ORFs, library matching, VCF summary and gene hits); R2 `genome-cli batch` (JSON lines) done; R3 done: Protein changes lab (BLOSUM62, size, charge, hydropathy and conservation scoring, offline) plus an optional online ESMFold step that compares contact maps of the original and changed protein (tested live on HBB, node tests in scripts/test_protein.mjs); R4 plugins done as declarative content packs (never run code)
- [x] Content-pack update check (optional, off by default, https only, checksum verified; `pack-index.json` is built with the web app and read from the website, tested with a mock server)
- [ ] Mobile app, signed installers [owner]
