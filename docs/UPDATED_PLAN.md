# Genome Lab: updated plan (December 2026)

This plan covers genetics and evolution teaching in **every major syllabus worldwide** and every kind of school and institution. Eswatini goes first as the pilot market (sections 2 to 3), then the region, then the world (sections 9 to 11). Each item has a status:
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
- Gene lab: 13 bundled human genes plus a live fetch from 14 species; one-letter change; 32 factor cards with seeds and rates; hotspot presets (KRAS, TP53).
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

## 8. Build order (Eswatini pilot; the worldwide order is section 11)
1. Cross lab → DNA builder and cell division → variation lab (the core inheritance topics, weakest in exams).
2. Population scenarios (sickle cell and malaria, MDR-TB, HIV adherence, artificial selection).
3. Investigation planner, then lessons and exam-style questions, then the teacher pack.
4. Android build, low-end mode, offline installers, PWA, expanded snapshot.
5. Lock and key view, insulin story, GMO card.
6. Genome browser, zoom journey, Variant-to-Fix "corrected" view.
7. Accessibility, the UI polish pass, translations (es/fr/pt), siSwati glossary.
8. Video export, Learning Passport package, release gate, merge.


---

## 9. Worldwide syllabus coverage

### 9.1 Syllabi checked
**Verified** means I read the official document or official listings, December 2026. **From secondary sources** means the topic list comes from publishers or teacher sites; check it against the official document before quoting it to a ministry.

| Syllabus | Level | Genetics and evolution content | Check |
|---|---|---|---|
| EGCSE Biology 6884 (Eswatini) | Upper secondary | See section 3 | Verified |
| Cambridge IGCSE Biology 0610 (2026–2028), also O Level 5090 | Upper secondary, 150+ countries | 17 Inheritance, 18 Variation and selection, 21 Biotechnology and genetic modification (sections 17 to 21) | Topic list verified; detail from secondary sources |
| Cambridge International AS & A Level Biology 9700 | Pre-university | Inheritance (dihybrid, linkage, epistasis, chi-square), gene control, selection and evolution (Hardy–Weinberg), genetic technology | From secondary sources |
| IB Diploma Biology (first assessment 2025) | Pre-university, 160 countries | A1.2 Nucleic acids, D1.1 DNA replication, D1.2 Protein synthesis, D1.3 Mutation and gene editing, D3.2 Inheritance, D4.1 Natural selection, A4.1 Evolution and speciation, D4.2 Stability and change | Structure verified; statements from secondary sources |
| AP Biology (CED effective Fall 2025, USA) | Advanced high school | Unit 5 Heredity (chi-square), Unit 6 Gene expression and regulation, Unit 7 Natural selection (Hardy–Weinberg, phylogeny) | Units and weights verified |
| NGSS (USA, 40+ states) | High school | HS-LS1-1 (DNA → proteins), HS-LS3-1 to 3 (heredity, variation, statistics and probability), HS-LS4-1 to 6 (evolution, natural selection, simulation) | Verified (state listings) |
| England: GCSE and A level Biology (AQA, OCR, Edexcel) | Secondary, pre-university | DNA, protein synthesis, meiosis, inheritance, variation, evolution, genetic engineering; A level adds Hardy–Weinberg, chi-square, gene expression, epigenetics, PCR, gel electrophoresis, genome sequencing | From secondary sources |
| India: CBSE Class 10 Science, Class 12 Biology (2025–26) | Secondary, senior secondary | Class 10 Ch. 8 Heredity (Mendel, sex determination); Class 12 Unit VII Genetics and Evolution (Mendel, molecular basis of inheritance: DNA, replication, transcription, translation, lac operon, Human Genome Project, DNA fingerprinting; evolution) and Biotechnology | Units verified; details from secondary sources |
| South Africa: CAPS Life Sciences Grades 10 to 12 | Secondary | DNA, RNA and protein synthesis, meiosis, genetics (monohybrid, dihybrid, blood groups, sex linkage, pedigrees, mutations, genetic engineering, DNA profiling), evolution, human evolution | From general knowledge; to verify |
| WAEC / NECO (West Africa) | Senior secondary | Variation, heredity (Mendel), chromosomes, probability, evolution theories | From secondary sources |
| Kenya (KCSE, moving to CBC), Uganda, Tanzania, Zambia, Zimbabwe, Botswana (BGCSE), Namibia (NSSCO), Malawi | Secondary | Cambridge-style genetics and evolution | To verify one by one |
| Australia (Australian Curriculum, Years 10 to 12), New Zealand (NCEA) | Secondary | DNA, inheritance, natural selection, evolution, gene technology | To verify |
| Others (Canada provinces, EU national curricula, Latin America, Asia) | Secondary | Same core | To verify by country, starting with languages the app has (Spanish, French, Portuguese) |

Sources: [IGCSE 0610 2026–2028 syllabus](https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf) · [IB Biology subject brief](https://www.ibo.org/globalassets/new-structure/recognition/pdfs/dp_sciences_biology_subject-brief_jan_2022_e.pdf) · [IB Biology 2025 topic list](https://www.savemyexams.com/learning-hub/subject-guides/ib-biology-topics/) · [AP Biology CED](https://apcentral.collegeboard.org/media/pdf/ap-biology-course-and-exam-description.pdf) · [AP Biology course overview](https://apcentral.collegeboard.org/courses/ap-biology) · [NGSS high school (Iowa listing)](https://educate.iowa.gov/pk-12/standards/academics/science/high-school) · [NGSS, National Academies](https://www.nationalacademies.org/read/18290/chapter/2) · [CBSE Class 10 Science 2025–26](https://www.cbseacademic.nic.in/web_material/CurriculumMain26/Sec/Science_Sec_2025-26.pdf) · [CBSE Class 12 Biology 2025–26](https://www.cbseacademic.nic.in/web_material/CurriculumMain26/SrSec/Biology_SrSec_2025-26.pdf) · [WAEC biology e-learning](https://waeconline.org.ng/e-Learning/Biology/Biomain.html)

### 9.2 Topic map across syllabi
Topics marked for each syllabus family: **S** = secondary (IGCSE, GCSE, EGCSE, CBSE 10, CAPS, WAEC, NGSS); **A** = pre-university (A level, IB, AP, CBSE 12); **U** = university.

| Topic | Who needs it | Feature | Status |
|---|---|---|---|
| DNA structure, base pairing | S A | DNA builder (helix, nucleotides, pairing game) | [new] |
| DNA replication (semi-conservative, Meselson–Stahl) | A | Replication animation and the Meselson–Stahl virtual experiment | [new] |
| Transcription and translation, genetic code | S A | Codon-by-codon protein view | [done] · [new] step-by-step animation (mRNA, tRNA, ribosome) |
| Gene regulation (lac operon, transcription factors), epigenetics | A U | Gene switch lab: operon on/off with lactose and glucose; methylation teaching model | [new] |
| Mutation types (substitution, insertion, deletion, frameshift) and their causes | S A | Gene lab and 32 factor cards | [done] |
| Chromosome mutations (non-disjunction, Down's syndrome, Turner, Klinefelter) | S A | Karyotype view and a meiosis error simulator | [new] |
| Mitosis, meiosis, crossing over, independent assortment | S A | Cell division animation; crossing-over explorer | [new] |
| Monohybrid crosses, codominance, ABO, sex linkage | S A | Cross lab | [done] |
| Dihybrid crosses (9:3:3:1), linkage and recombination frequency, epistasis | A | Cross lab: two genes, linkage distance, epistasis presets | [new] |
| Pedigrees (dominant, recessive, X-linked) | S A | Pedigree builder: draw families, infer the pattern, carrier probability | [new] |
| Chi-square test | A (AP, A level, IB) | Cross lab | [done] |
| Probability and statistics of traits (NGSS LS3-3, LS4-3) | S A | Cross lab, variation lab, experiment designer | [partial] |
| Continuous and discontinuous variation, polygenic traits, genes plus environment | S A | Variation lab | [new] |
| Natural selection, adaptation, drift, gene flow, bottleneck, founder effect | S A U | Population engine | [done] · [new] presets for bottleneck and founder effect |
| Hardy–Weinberg equilibrium | A U | Hardy–Weinberg calculator plus a test of real against expected genotype counts | [new] |
| Speciation, phylogeny, common ancestry (AP Unit 7, NGSS LS4-1) | A U | Tree lab: compare real protein sequences across 13 species (Ensembl), build a tree, read relatedness | [new] |
| Human evolution and fossils (CAPS, CBSE) | S A | Timeline with labelled reconstructions and evidence notes | [new] |
| Antibiotic resistance, MDR-TB, finishing a course | S A | Resistance lab | [new] |
| Sickle cell and malaria | S A | Cross lab plus a population scenario | [partial] |
| Biotechnology: GMOs, insulin, enzymes and fermenters | S A | Insulin story, GMO card, enzyme lock and key | [new] |
| PCR, gel electrophoresis, DNA profiling and fingerprinting | A (CAPS, CBSE 12, A level) | Virtual gel lab: cut, run and compare bands with made-up teaching profiles (never real people) | [new] |
| Genome projects, sequencing, bioinformatics, BLAST-style search | A U | Genome browser plus a sequence comparison tool (alignment of two sequences) | [new] |
| Gene editing (CRISPR) concepts and ethics | A U | Variant-to-Fix "what if corrected", ethics card; no protocols | [partial] |
| Protein structure and function, enzymes | S A U | AlphaFold, ESMFold, RMSD, lock and key | [partial] |
| Cancer as a genetic disease | S A U | Cancer Lab | [done] |
| Pharmacogenomics, drug targets | U (medicine, pharmacy) | Medicine tab (ChEMBL) | [partial] |
| Biodiversity and human impact simulation (NGSS LS4-6) | S | Population engine, two areas with habitat change | [new] preset |
| Investigation skills: hypothesis, variables, controls, repeats, data, conclusions | All | Experiment designer, investigation planner | [partial] |

## 10. Features for every kind of school and institution

### 10.1 All schools (primary, secondary, public, private, rural, urban, special)
- **Syllabus picker:** choose your syllabus (EGCSE, IGCSE, GCSE, IB, AP, NGSS, CBSE, CAPS, WAEC and more) and see only its lessons, its vocabulary and its exam-style questions. Each lesson is tagged with syllabus codes. [new]
- **Lessons, challenges and exam-style questions** for every topic in 9.2, written fresh (never copied from exam boards), with worked answers and mark-scheme-style feedback. [new]
- **Teacher tools without accounts:** class assignments shared as a file or QR code; students' answers saved locally and exported as a file the teacher imports; a gradebook CSV. No personal data leaves the device. [new]
- **LMS integration:** packages for Moodle, Google Classroom, Microsoft Teams and Canvas (LTI 1.3, SCORM 1.2/2004, xAPI), plus the Eswatini Learning Passport and other national platforms. [new]
- **Offline-first and low-cost devices:** offline mode [done]; Android, a low-end mode, a USB or school-server install, and a Progressive Web App. [new]
- **Classroom and projector mode** (large text, step-by-step), **printable worksheets and teacher guides** (PDF). [new]
- **Accessibility (WCAG 2.2 AA):** keyboard control everywhere, screen-reader descriptions of every chart and 3D structure, a dyslexia-friendly font option, high contrast, captions on every video, reduced motion, simple-language mode. [partial]
- **Languages:** English, Spanish, French and Portuguese [done]; siSwati, isiZulu, Afrikaans, Swahili, Hindi, Arabic, Chinese and others by community translation, with a translation guide and glossary file. [new]
- **Special-needs and early years:** Discover mode with big pictures, read-aloud (text to speech), and fewer choices. [partial]
- **Primary schools:** Discover mode lessons on "living things", heredity ("why do I look like my family?") and variation, with no jargon. [new]

### 10.2 Universities, colleges and teacher training
- **Lab mode for coursework:** real data, statistics, exports [done]; assignment templates per topic [new].
- **Python package and Jupyter notebooks** (the same Rust core via the CLI or JSON API, or Python bindings) for bioinformatics and population-genetics courses. [new]
- **Datasets:** downloadable, cited snapshots (cancer counts, structures, simulation outputs) with licences. [new]
- **Teacher-training packs:** how to teach each topic with the app, common misconceptions (from examiner reports), and assessment ideas. [new]
- **Citable releases:** Zenodo DOI and a CITATION.cff file. [owner: Zenodo account] · CITATION.cff [new]

### 10.3 Medical, nursing, pharmacy and allied-health schools
- **Clinical genetics teaching:** pedigrees with risk calculation, carrier screening concepts, ClinVar classifications explained, ACMG terms in plain language (education only). [new]
- **Genetic counselling role-play:** made-up families and cases, never real patients. [new]
- **Pharmacogenomics concepts** (e.g. why some people process a medicine differently), from public data, with clear "not for prescribing" labels. [new]
- **Cancer genetics:** Cancer Lab [done], plus hereditary cancer (BRCA1) pedigree cases [new].

### 10.4 Agricultural colleges, ministries of agriculture, research parks (e.g. RSTP)
- **Breeding lab:** artificial selection, heritability, selection response, inbreeding, with livestock and crop teaching examples. [new]
- **Plant and animal genes from Ensembl** (cow, chicken and others already supported; add Ensembl Plants for maize, rice, sorghum and cassava). [new]
- No real breeding advice; labelled teaching models.

### 10.5 Public health, ministries of health, NGOs
- **Resistance and adherence lessons** (antibiotics, TB, HIV, malaria drug resistance) as conceptual models. [new]
- **Health-literacy modules:** sickle cell carrier screening, why vaccines and screening matter (HPV and cervical cancer), smoking and DNA damage. Written with health professionals; education only. [new]

### 10.6 Museums, science centres, libraries, outreach
- **Kiosk mode:** full screen, resets itself, touch-friendly, attract loop. [new]
- **Video and image export** for social media and talks [new]; a "story" mode that steps through a guided narrative (e.g. "One letter: sickle cell"). [new]

### 10.7 Homeschool, adult learners, MOOCs
- Self-paced courses with progress saved on the device; a certificate of completion (stored locally, not a credential). [new]

### 10.8 Governments and ministries of education
- **Syllabus coverage reports** per country (like section 3) [partial: Eswatini done]; a deployment guide; the privacy statement; an offline mass-install image; and pilot evaluation tools (a pre and post quiz, an anonymous usage summary the school chooses to share). [new]

### 10.9 Privacy and trust (all institutions)
- No accounts, no tracking, no ads; nothing leaves the device unless the user fetches public data. Designed to fit GDPR, POPIA (South Africa), the Eswatini Data Protection Act, COPPA and FERPA (USA). A plain-language privacy statement and data-flow diagram. [new]
- An open licence (Apache-2.0); public data credits on every screen [done].

## 11. Updated build order (replaces section 8)
1. **Core topics shared by most syllabi:** DNA builder, transcription and translation animation, cell division with crossing over, karyotype and non-disjunction, variation lab, pedigree builder, dihybrid crosses with linkage and epistasis, Hardy–Weinberg.
2. **Evolution and populations:** population presets (sickle cell and malaria, resistance, HIV adherence, bottleneck, founder effect, habitat change, breeding), tree lab (phylogeny from real sequences), human evolution timeline.
3. **Biotechnology:** insulin story, GMO card, enzymes lock and key, virtual gel and PCR lab, gene switch (lac operon), CRISPR concept and ethics card.
4. **Learning layer:** syllabus picker and tags, lessons and challenges, exam-style questions, investigation planner, teacher tools (assignments, file-based submissions, gradebook CSV), printable worksheets and teacher guides.
5. **Reach:** Android and the low-end mode, the offline installer and USB image, the PWA, classroom, kiosk and projector modes, LMS packages (SCORM, LTI, xAPI), the Learning Passport package.
6. **Higher education and professions:** Python package and notebooks, datasets, clinical-genetics and counselling cases, pharmacogenomics concepts, breeding lab, Ensembl Plants.
7. **Quality:** genome browser, zoom journey, accessibility to WCAG 2.2 AA, the UI polish pass, translations (community process plus siSwati and other priority languages), the privacy statement, CITATION.cff, video export.
8. **Release gate** (section 7), then merge to `main`.

Every new module follows the safety rules in section 5. Every lesson is checked against at least one official syllabus document before it is tagged with that syllabus.
