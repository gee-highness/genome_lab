# Genome Lab: use cases and marketing brief

**One line:** a free, open-source sandbox where anyone can change DNA and watch what happens, from a child poking at a spelling mistake to a researcher exploring a cancer variant.

**Honesty rule for all marketing:** say "teaching and exploration tool". Never say it diagnoses, predicts a person's health, designs drugs that "will work", or builds a body from DNA. Every result in the app carries an evidence label and a "predictions need wet-lab validation" note. Claims below are tagged **[today]** (works now) or **[planned]** (on the roadmap, not built or not finished).

---

## 1. What it is
Genome Lab lets you load real genes, change a letter, apply real-world causes of mutation (sunlight, smoke, ageing, broken repair and more), and see the effect on the protein and its 3D shape. A population simulator shows how changes spread over generations. It runs on desktop and in the browser, in English and Spanish. It is free, Apache-2.0, with public code anyone can improve.

## 2. Who it is for (audiences)
| Audience | Their problem | What Genome Lab gives them |
|---|---|---|
| Children (about 5 to 11) and families | Genetics sounds abstract and scary | Big, playful "change a letter, see what happens" [planned: Discover mode; today: one simple screen] |
| Secondary-school students and teachers | Hard to *see* mutations, selection and drift; textbooks are static | Hands-on experiments with real genes, repeatable with a seed [today] |
| University students | Labs are expensive and slow; concepts are scattered across tools | One place for mutation effects, protein shape, evolution [today] |
| Researchers and bioinformaticians | Quick hypothesis checks need glue between many databases | Real data from Ensembl, AlphaFold, ClinVar, ChEMBL, cBioPortal in one view [data modules built; screens planned] |
| Science communicators, museums, YouTube, journalists | Need accurate, good-looking visuals fast | Shareable runs, screenshots, short videos [planned: video export] |
| Patient and health-literacy groups | Variant reports are unreadable | Plain-language "what a change does" views (education only, not medical advice) [planned] |
| Developers and open-source contributors | Want a real project with a clear plug-in point | Add a mutation "factor card" in one small file; guided in CONTRIBUTING.md [today] |

## 3. Core use cases

### 3.1 "What does one letter change?" (education) [today]
Pick a gene (13 bundled human genes, or any protein-coding gene from 14 species fetched live from Ensembl), change one DNA letter, and see: silent, missense (one amino acid swapped), nonsense (protein stops early) or stop-lost. The app marks the changed amino acid on the AlphaFold 3D structure and on a confidence strip.
- *Classroom example:* sickle-cell disease. Change one letter in HBB (rs334), see Glu to Val at position 6 (7 counting the start Met).
- *Why it lands:* students see cause and effect in under a minute, with real data rather than a cartoon.

### 3.2 "What causes mutations in real life?" (factor lab) [today]
32 factor cards, each a short plain-language explanation plus a simulation with a seed and a rate you choose: copying errors, spontaneous C-to-T, UV light, tobacco smoke, aflatoxin, aristolochic acid, APOBEC enzymes, oxidative damage, broken proofreading and mismatch repair, platinum chemotherapy, ageing, repeat slippage, jumping genes, virus DNA insertion, duplications, deletions, inversions, chromothripsis and more.
- *Use:* compare "sun" and "smoke" on the same gene and see different fingerprints (which letters change to which).
- *Why it lands:* links everyday risks (sunburn, smoking, mouldy grain) to what happens inside DNA, which is memorable for health education.
- Every card is labelled **RoughEstimate**: a teaching model with a user-chosen rate, not a measurement.

### 3.3 "Does a change change the shape?" (protein structure) [today]
Shows the AlphaFold-predicted structure with per-residue confidence (colour *and* pattern, so it works for colour-blind users), then predicts the changed protein with ESMFold and reports how much the shape moved (RMSD, in angstroms) with a plain-language reading and a reminder that small differences can be noise.
- *Why it lands:* turns "protein misfolding" from a phrase into something you can rotate and compare.

### 3.4 "How do changes spread?" (evolution) [today: one gene; engine built for many genes]
Simulate a population: size, starting share, selection advantage, mutation, drift. See the variant rise, vanish or fix, once or over 200 runs.
- Built in the engine (screen planned): many genes at once, recombination, two areas with migration and different environments, linkage and diversity charts.
- *Use:* teach natural selection, genetic drift and why small populations lose variety.

### 3.5 Cancer exploration [data module built; screens planned]
Real tumour mutation counts per amino-acid position for 32 cancer types (TCGA PanCancer Atlas via cBioPortal), shown per gene and cancer type; hotspot presets (KRAS G12D/G12V/G13D, TP53 R175H/R248Q/R273H) that apply the exact DNA change in one click [today].
- *Use:* "why is KRAS G12 mutated so often in pancreatic cancer?" with real numbers.
- *Positioning:* exploration of public research data. It does not diagnose, rank treatments for a person, or claim cures.

### 3.6 Variant lookup (Variant-to-Fix, early) [data module built; screen planned]
For a protein change, show what ClinVar (NCBI) records, such as "Pathogenic, reviewed by expert panel", with a link to the record, plus the structure view. Education only.

### 3.7 Known drugs for a protein (Drug Discovery Lab, early) [data module built; screen planned]
List approved and trial drugs that act on a protein, with mechanism and phase, from ChEMBL (for example EGFR inhibitors). Shows *what is known*. The plan includes a "key and lock" game for children. The app does **not** design, optimise or give synthesis routes for compounds, and says drug predictions need lab validation.

### 3.8 Reproducible "experiments" [partly today]
Same seed and settings give the same result, so teachers can set a task and check answers, and researchers can share a run. [planned: save/load settings file, control vs treatment, replicates, parameter sweeps with confidence intervals, export to CSV/JSON/FASTA/PDB]

### 3.9 Open-source learning and contribution [today]
Add a mutation process by implementing one small interface; tests and a guide are provided. Good first projects for students and bioinformatics courses.

## 4. Why it is different
- **Real data, honest labels:** real sequences (Ensembl, UniProt checked), real structures (AlphaFold DB, EMBL-EBI and Google DeepMind, CC BY 4.0), real tumour data (TCGA via cBioPortal). Teaching models are labelled as such.
- **One tool, three depths:** playful for kids, guided for students, detailed for scientists (**[planned]** three switchable modes).
- **Free and open:** Apache-2.0, no accounts, no ads, nothing uploaded. Runs offline for the core; online only to fetch public data on request.
- **Accessible by design:** pattern-coded confidence (not colour alone), screen-reader labels, English and Spanish [today]; more languages and keyboard-controlled 3D [planned].
- **Cross-platform:** one shared Rust core, desktop (Linux, Windows, macOS builds in CI), browser (WebAssembly) [today]; Android and iOS [planned].

## 5. Sample messages
- **Parents / schools:** "Change one letter of DNA and watch a real protein change. Free, safe, no sign-up."
- **Teachers:** "Real genes, repeatable experiments, no lab needed. Set a task, check it with a seed."
- **Students:** "See why one tiny spelling mistake can cause sickle-cell disease, and what sunlight, smoke and ageing do to DNA."
- **Researchers/educators:** "Ensembl, AlphaFold, ClinVar, ChEMBL and TCGA in one explorer. Open source; add your own models."
- **Developers:** "Add a mutation process in one file. Rust core, Tauri app, WebAssembly demo."

## 6. Suggested campaign angles
1. **"One letter"** short videos: sickle cell (HBB), KRAS G12D, TP53 R175H. 15 to 30 seconds each.
2. **"What does the sun do to DNA?"** UV vs smoke vs ageing fingerprints.
3. **"Spread of a gene"** drift and selection animations for teachers.
4. **Back-to-school pack:** lesson plans and worksheets [planned: Lessons and challenges].
5. **Contributor call:** "Add a mutation card" for student coding clubs and hackathons.

## 7. What not to claim
- Not a diagnostic, medical-advice or personal-genome tool (public reference data only, no uploading a person's genome).
- Not able to compute a whole organism or body from DNA (nobody can). Future body views use labelled reconstructions and templates, not predictions.
- No "this will work as a drug" or "cure" statements. Drug and cancer modules are exploration of public data.
- Do not state numbers of species or genes beyond what is shipped: today 13 bundled genes plus live Ensembl lookup in 14 species; 32 mutation cards; 32 cancer studies (data module).
- No lab protocols, synthesis-ready sequences or ordering exports will ever be offered (see SECURITY.md and the safety plan).

## 8. Proof points you can use today
- Website with in-browser demo: https://gee-highness.github.io/genome_lab/
- Public code: https://github.com/gee-highness/genome_lab (Apache-2.0)
- Tests on Windows, macOS and Linux in CI; every bundled gene verified against UniProt.

## 9. Data credits to show wherever data appears
AlphaFold Protein Structure Database (EMBL-EBI and Google DeepMind), CC BY 4.0 · Ensembl · UniProt · ESMFold (Meta AI) · cBioPortal and TCGA Research Network · ChEMBL (EMBL-EBI), CC BY-SA 3.0 · ClinVar (NCBI) · Mol* viewer (MIT).
