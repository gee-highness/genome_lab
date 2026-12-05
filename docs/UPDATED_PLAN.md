# Genome Lab: updated plan (December 2026)

This plan sets the target market first (Eswatini schools, then the region, then the world) and lists every feature needed to serve it. Each item has a status:
**[done]** built and verified on `build/full` · **[partial]** works, with gaps · **[new]** to build · **[owner]** needs the owner's accounts, devices or contacts.
Nothing merges to `main` until every non-owner item is done and checked in the real app. `docs/BUILD_STATUS.md` is the short checklist; this file is the full plan.

---

## 1. Who it is for, in order

1. **Eswatini secondary schools (Forms 4 and 5, EGCSE Biology 6884)**, through the Ministry of Education and Training (MoET), the Examinations Council of Eswatini (ECESWA) and the Eswatini Learning Passport.
2. **Eswatini teacher training, the University of Eswatini and colleges** (genetics, bioinformatics, statistics teaching).
3. **Junior secondary and primary schools** (simpler Discover mode; the Primary Certificate Science syllabus has a "Living Things" strand).
4. **Southern Africa and other Cambridge-style syllabi** (South Africa CAPS Life Sciences, Botswana, Namibia, Zambia, Zimbabwe, Kenya; IGCSE 0610 worldwide). Most share the same genetics topics as EGCSE.
5. **Universities, science communicators, museums and researchers worldwide** (live data from Ensembl, AlphaFold, ClinVar, ChEMBL and TCGA in one free tool).

## 2. What the research says

### 2.1 The Eswatini syllabus (verified)
Source: ECESWA, *EGCSE Biology (6884) syllabus, 2024–2026 examinations* (34 pages), read in full for this plan.
- The Inheritance section covers: chromosomes, genes, alleles, haploid and diploid (2.1a); **DNA structure with base pairing A–T, C–G (2.1b)**; mitosis and meiosis, simply (2.2, 2.3); **monohybrid crosses with genetic diagrams or Punnett squares (2.4b)**; sex inheritance XX/XY (2.4c); **codominance with ABO blood groups (2.4d)**; **sex linkage: colour blindness and haemophilia (2.4e–g)**.
- The Variation section covers: continuous and discontinuous variation (2.5b); **mutation, with albinism and Down's syndrome as examples (2.5c)**; mutation creates new alleles (2.5d); **ionising radiation and some chemicals raise the mutation rate (2.5e)**; **cancer causes, prevention and treatment, with cervical and prostate cancer as examples (2.5f)**; **sickle cell anaemia and its link with malaria (2.5g)**; and differential survival (2.5h).
- The Selection section covers: artificial selection for economically useful plants and animals (2.6a); natural selection and evolution (2.6b, c); **MDR tuberculosis as an example of evolution by natural selection (2.6d)**; and completing a full course of antibiotics (2.6e).
- The Biotechnology section covers: enzymes and fermenters (3.1); cloning (3.1c, d); **genetic engineering of human insulin in bacteria (3.2b)**; and the advantages and disadvantages of GMOs (3.2d).
- Elsewhere the syllabus covers: **enzymes and "lock and key" (5.0c)**; temperature and pH effects on enzymes (5.0b); **tobacco smoke and lung cancer**; insulin and blood glucose; **HIV transmission, prevention and treatment (1.4)**.
- On skills, **50% of marks are for skills**, including practical and investigative skills: predictions and hypotheses, recording data, interpreting data, planning investigations, controlling variables, and validity and reliability. The practical paper (Paper 3, or Paper 4 as the alternative) is worth 20%.
- Examiner reports (2020 and 2023) say candidates do poorly on inheritance and give vague answers on natural selection. Those are exactly the topics a simulation helps with.
- The syllabus assumes laboratories "furnished with functional equipment", which many schools lack. A virtual lab fills that gap.

### 2.2 Eswatini digital context
- The senior secondary curriculum is fully digitised on the **Eswatini Learning Passport** (UNICEF and MoET), which already hosts Form 4 Biology.
- **ESCCOM** (Universal Access and Service Fund) has given mobile computer labs of 45 laptops each to more than 20 secondary schools, and donated desktops, laptops and projectors to MoET (December 2025). Many schools therefore use **laptops, not tablets**, so desktop builds matter as much as Android.
- Eswatini has **no dedicated ICT-in-Education policy** (World Bank 2022, cited by UNDP), and **data costs and the urban–rural divide** limit use. So the app must be **offline-first, small, and installable from a USB stick or a school server**.
- siSwati and English are both taught. Science is examined in English, so siSwati support should mean a glossary and explanations alongside English, not a replacement.

### 2.3 Global interest
- Controlled studies in **Kenya, Malawi, Ethiopia and Tanzania** show virtual labs raise science scores, often in schools with no working lab. In one Kenyan study of 339 biology students, the virtual-lab group scored 66.4 against 49.9 for the control group.
- Adoption is still **low in rural South Africa** because of connectivity and teacher training. This favours offline tools that come with teacher guides.
- Commercial products already target this market: PraxiLab, Blue STEM Labs (marketed as "offline, mobile-first, curriculum-aligned") and Labster pilots in Lagos. That proves there is demand. Genome Lab's edge is that it is **free, open source, uses real data, and goes deeper** (real genes, real structures, real tumour data, real statistics).
- **Royal Science and Technology Park** (biotechnology site at Nokwane, focused on medical and agricultural biotechnology) is a natural partner for outreach and for higher-level use.

Sources: [EGCSE Biology 6884 syllabus](https://www.examscouncil.org.sz/upload-centre/syllabus/EGCSE%20Biology%202024-2026%20Syllabus.pdf) · [EGCSE examiner report 2023](https://www.examscouncil.org.sz/upload-centre/examiner_report/EGCSE%20Biology%202023%20Examiner%20Report.pdf) · [EGCSE examiner report 2020](https://www.examscouncil.org.sz/upload-centre/examiner_report/EGCSE%20Biology%202020%20Exminer%20Report.pdf) · [UNDP digital readiness, Eswatini](https://www.undp.org/sites/g/files/zskgke326/files/2024-12/dra_report_eswatini.pdf) · [ICT boost for schools (ESCCOM)](https://independentnews.co.sz/36175/science-technology/ministers-welcome-ict-boost-for-schools/) · [Learning Passport boost](https://www.insidebiz.co.sz/eswatini-learning-passport-initiative-receives-major-boost/) · [Eswatini Learning Passport](https://eswatini.learningpassport.unicef.org) · [World Bank: STEM in Eswatini](https://blogs.worldbank.org/en/nasikiliza/Eswatini-new-approach-helping-students-for-STEM-careers) · [Virtual labs in low-resource STEM, evidence review](https://lab.atenu.org/research/virtual-labs-low-resource-stem-evidence-review/) · [Teachers' perceptions of virtual labs in rural schools](https://link.springer.com/article/10.1007/s10639-025-13412-z) · [Virtual labs in African STEM education](https://edutech.global/virtual-labs-in-african-stem-education/) · [Blue STEM Labs](https://www.bluesandstemlabs.com/simulations) · [Royal Science and Technology Park](https://rstp.org.sz/about-us/)

## 3. Syllabus coverage map (EGCSE 6884)

| Syllabus point | What Genome Lab offers | Status |
|---|---|---|
| 2.1a chromosome, gene, allele | Gene picker with real genes; the zoom journey shows chromosome → gene → protein | [partial] (genes) · [new] (zoom journey, chromosome view) |
| 2.1b DNA structure, base pairing | Coding sequence view | [partial] · [new] **DNA builder**: double helix, nucleotides, A–T/C–G pairing game |
| 2.1a(ii) gene codes for a protein | Change a letter → see the protein change, codon by codon | [done] |
| 2.2 / 2.3 mitosis, meiosis (simple) | [new] **Cell division animation**: copying (identical cells) vs halving (gametes, shuffling) |
| 2.4b monohybrid crosses, Punnett squares | [new] **Cross lab**: pick parents, build the Punnett square, predict and check ratios with many virtual offspring |
| 2.4c sex inheritance | [new] in Cross lab (XX × XY) |
| 2.4d codominance, ABO groups | [new] in Cross lab (IA, IB, Io) |
| 2.4e–g sex linkage: colour blindness, haemophilia | [new] in Cross lab (X-linked alleles, carrier mothers), plus a pedigree view |
| 2.5b continuous vs discontinuous variation | [new] **Variation lab**: one gene (blood group bars) vs many genes plus environment (height histogram) |
| 2.5c mutation: albinism, Down's syndrome | Point mutations [done]; albinism gene (TYR) [new, bundled]; trisomy 21 view in the chromosome map [new] |
| 2.5d mutation makes new alleles | Factor cards and evolution | [done] |
| 2.5e radiation and chemicals raise the mutation rate | Factor cards: UV, X-ray/ionising, smoke, aflatoxin and more, with rates you set | [done] · [new] side-by-side rate comparison for exams |
| 2.5f cancer (cervical, prostate): causes, prevention, treatment | Cancer Lab (32 tumour types incl. cervical and prostate, real data) | [done] (data) · [new] cancer lesson: HPV and cervical cancer, screening and vaccination, written as education not advice |
| 2.5g sickle cell and malaria | HBB sickle mutation [done] · [new] **malaria scenario** in the population engine (carriers protected, heterozygote advantage) |
| 2.5h variation and competition → survival | Population engine | [done] · [new] guided lesson |
| 2.6a artificial selection | [new] **Breeding lab**: select cattle (e.g. Nguni-style traits) or maize for a trait over generations (teaching model) |
| 2.6b, c natural selection and evolution | Population engine (selection, drift, migration, many genes) | [done] |
| 2.6d, e MDR-TB, finishing antibiotics | [new] **Resistance lab**: bacteria under a drug course; stopping early lets resistant strains win (teaching model, no real pathogen sequences) |
| 3.2 genetic engineering: insulin in bacteria | [new] **Insulin story**: INS gene (bundled) → plasmid → bacteria → insulin; concept animation only, no lab protocol |
| 3.2d GMOs: pros and cons | [new] discussion card with balanced points |
| 5.0c enzymes: lock and key | [partial] AlphaFold structures · [new] **Lock and key view** (shared with the Drug lab): substrate fits the active site; temperature and pH change the shape |
| 1.4 HIV | [new] **HIV lesson**: how the virus copies itself with errors, so treatment must be taken every day (drug resistance by selection; educational, no sequences of the virus) |
| Tobacco and lung cancer | Tobacco factor card [done] · [new] link to the lung cancer study in Cancer Lab |
| Skills: hypotheses, variables, controls, repeats, data, reliability (50% of marks) | Experiment designer with control vs treatment, replicates, 95% intervals, Welch test [done] · [new] **Investigation planner** that walks through hypothesis → variables → control → repeats → table → graph → conclusion, the way Paper 3/4 asks |
| Exam practice | [new] **Exam-style questions** per topic, written fresh (no copied ECESWA papers), with worked answers |

## 4. Product features

### 4.1 Done (verified in the real app with screenshots)
- Gene lab: 10 bundled human genes plus a live fetch from 13 species; one-letter change; 32 factor cards with seeds and rates; hotspot presets (KRAS, TP53).
- AlphaFold 3D structure with a confidence strip (patterns as well as colours); ESMFold prediction of the changed shape; RMSD reading.
- Evolution: one-gene drift and selection, plus the population engine (many genes, two areas, migration, recombination, linkage, diversity).
- Experiment designer with statistics checked against scipy.
- Cancer Lab (cBioPortal, 32 TCGA studies), Medicine (ClinVar with the older-numbering fallback; ChEMBL known drugs).
- Modes: Discover, Explore and Lab. Export to FASTA, PDB, CSV and JSON. Settings files.
- Languages: English (default), Spanish, French, Portuguese.
- **Offline:** disk cache, an offline switch, and a 1.1 MB bundled snapshot (structures for the 10 genes, cancer data for 4 genes × 32 studies, drug and ClinVar lookups). Tested with the network cut.
- Website with a WebAssembly demo; CI on Windows, macOS and Linux.

### 4.2 New, for the Eswatini curriculum (priority 1)
1. **Cross lab** (Punnett squares, monohybrid crosses, sex inheritance, codominance and ABO, sex linkage, pedigrees, predicted vs observed ratios with a chi-square explained simply).
2. **DNA builder and cell division** (helix, base pairing, mitosis vs meiosis, simple animations).
3. **Variation lab** (continuous vs discontinuous; genes plus environment).
4. **Scenario presets in the population engine:** sickle cell and malaria; MDR-TB and antibiotic courses; HIV treatment adherence; artificial selection (cattle, maize).
5. **Insulin and genetic engineering story**; GMO discussion card.
6. **Lock and key view** (enzymes and drugs); temperature and pH shape change (teaching model).
7. **Investigation planner** (Paper 3/4 skills) built on the experiment designer.
8. **Lessons and challenges:** one per syllabus point in section 3, each 10 to 20 minutes, with exam-style questions and worked answers.
9. **Teacher pack:** a printable guide per lesson, a syllabus mapping sheet, answer keys, and offline PDFs.
10. **siSwati:** a glossary of every biology term used, plus interface text and lesson summaries in siSwati, checked by native-speaker teachers [owner: needs reviewers].
11. **Bundled genes for the syllabus:** TYR (albinism), HBB (done), F8 (haemophilia A), OPN1LW (colour vision), ABO, INS (done), CFTR (done), and a short Mycobacterium tuberculosis drug-target teaching set (rpoB, katG, public reference data only, never pathogen genomes or enhancement).

### 4.3 New, for schools with few devices and little data (priority 1)
1. **Android build** (Tauri mobile) in CI, plus a small APK to side-load. Test it on a low-end phone profile (2 GB RAM).
2. **Low-end mode:** 3D off by default on weak devices, a 2D structure picture instead, reduced animations.
3. **Install without internet:** one installer per platform, a USB-stick bundle, and the website usable as an offline Progressive Web App.
4. **Classroom mode:** the teacher projects one screen; large text; a "next step" button; no typing needed.
5. **Learning Passport package:** a SCORM or xAPI (or plain HTML) export of the lessons so MoET can host them on the Learning Passport [owner: needs MoET contact].
6. **Expand the offline snapshot** to every bundled gene for cancer, drugs and ClinVar, with an optional "download everything for my school" pack.

### 4.4 Remaining from the original build list (priority 2)
1. Genome browser: chromosome map (real GRCh38 lengths), genes in a region, live from Ensembl and cached.
2. Zoom journey: DNA → gene → protein → cell → tissue → organ → body, real scale, labelled reconstructions (not predictions).
3. Variant-to-Fix: "what if this letter were corrected" (educational only, no editing protocols).
4. Drug Discovery key-and-lock view (shared with 4.2.6).
5. Accessibility: keyboard 3D controls, a text description of each structure, screen-reader labels, a contrast audit (issue #12).
6. UI/UX polish pass on every screen: larger, friendlier Discover mode; clearer hierarchy; fix chart label clipping; design and accessibility reviews with screenshots.
7. Translations for the 21 newer factor cards (es, fr, pt), then siSwati.
8. Video and image export for sharing (an animated run as a GIF or WebM; a screenshot with credits).

### 4.5 Wider use cases (priority 3)
- **University:** Lab mode as a bioinformatics teaching tool (real data, statistics, export to standard formats); assignment templates.
- **Science outreach:** a museum or kiosk mode (full screen, resets itself).
- **Health literacy:** plain-language variant explanations (education only, clear "not medical advice").
- **Agriculture (RSTP, Ministry of Agriculture):** a breeding and selection teaching model with livestock and crop examples; no real breeding advice.
- **Researchers:** CLI and JSON API for scripted runs; reproducible seeds; a citable release (Zenodo DOI) [owner].
- **Contributors:** "add a factor card" and "add a lesson" guides; translation guide.

## 5. Safety rules (apply to every new feature)
- Public reference data only; no personal genomes; no medical advice; evidence labels on every teaching model.
- Pathogen content (TB, HIV, malaria) is **conceptual population modelling only**: no pathogen sequences beyond public reference protein views, no virulence or transmissibility enhancement, no lab protocols, and no synthesis or ordering exports.
- Genetic-engineering content stays at syllabus level (what and why, not how to do it in a lab).
- Cancer and HIV lessons are reviewed for accuracy and kindness, and point to health services for real questions.

## 6. Marketing and rollout plan (Eswatini first)
1. **Build** sections 4.2 and 4.3 (the curriculum features and the low-device features).
2. **Package:** a one-page pitch, the syllabus coverage map (section 3), the teacher pack, demo screenshots and video, and the offline installers.
3. **Pilot offer to MoET** (free): 3 to 5 schools, including at least one ESCCOM mobile-lab school and one rural school, for one term [owner].
4. **Measure:** a short pre and post quiz on inheritance and natural selection (the topics examiners flag), teacher feedback, usage time. Report honestly.
5. **Then:** the Learning Passport listing, teacher-training sessions (in-service and at colleges), the University of Eswatini, and RSTP outreach.
6. **Then:** neighbouring syllabi (CAPS, BGCSE, NSSCO, Zambia, Zimbabwe, Kenya) by adding coverage maps; Cambridge IGCSE 0610 worldwide.
7. **What not to claim:** see `docs/MARKETING_USE_CASES.md` section 7. Do not claim exam results until the pilot measures them.

## 7. Release gate (all required before merging to `main`)
- Every [new] item in sections 4.2, 4.3 and 4.4 is done, except those marked [owner].
- Tests are green on Windows, macOS, Linux and Android; JS check, WASM build, desktop check.
- Every screen and lesson has been exercised in the real app, screenshots reviewed, with the network both on and off.
- The data and licence manifest is complete, and the safety rules in section 5 have been checked for every module.
- The website, README and marketing documents are updated to match what is shipped.

## 8. Build order
1. Cross lab → DNA builder and cell division → variation lab (the core inheritance topics, weakest in exams).
2. Population scenarios (sickle cell and malaria, MDR-TB, HIV adherence, artificial selection).
3. Investigation planner, then lessons and exam-style questions, then the teacher pack.
4. Android build, low-end mode, offline installers, PWA, expanded snapshot.
5. Lock and key view, insulin story, GMO card.
6. Genome browser, zoom journey, Variant-to-Fix "corrected" view.
7. Accessibility, the UI polish pass, translations (es/fr/pt), siSwati glossary.
8. Video export, Learning Passport package, release gate, merge.
