# Genome Lab

Part of **GSS Labs**, the free practice labs from G Solutions Squared (Genome Lab and Geography Lab). Downloads for both: https://gee-highness.github.io/gss-labs/#download

An open-source sandbox for genomes. Load real genomes, change a letter, a gene or the environment, and follow the effect from DNA to protein to cell to body to population. Built to be playable by a child and useful to a lab.

**Status:** active development; no installers released yet (see `docs/RELEASING.md`). Working today in the desktop app:
- 26 labs and tools (new: small complete genomes, conservation across species): genes and mutations, factor cards, evolution and populations, experiment designer, crosses and pedigrees, DNA builder, cell division, karyotypes, genome map (real GRCh38 loci), Variant to Fix, pharmacogenomics cards, counselling cases, investigation planner, species tree, cancer hotspots (cBioPortal), drugs (ChEMBL), variants (ClinVar), predicted shapes (AlphaFold, ESMFold) with a 3D viewer
- Learn tab: 26 lessons and 78 quiz questions tagged by syllabus (Eswatini EGCSE, IGCSE, GCSE, IB, AP, NGSS, CBSE, South Africa CAPS/IEB, WAEC, A level, university), NSC-style exam practice (25 questions, marking guidelines, timed paper builder), progress export (CSV/JSON), teacher tools (assignments, gradebook, xAPI, SCORM, printable worksheets)
- Evidence pack (44 PubMed references, ClinicalTrials.gov snapshot) and a Trials explorer in the Medicine tab; information only, never medical advice
- **Offline first:** a bundled snapshot (333 files) and a disk cache make everything work without a network; online is for updates and extra downloads
- English, Spanish, French and Portuguese tab labels; command-line tool and WebAssembly build

## Planned platforms
Windows, macOS, Linux, Android, iOS and web (one shared Rust core, Tauri shell).

## Docs
- [Genome Lab plan](docs/GENOME_LAB_PLAN.md): features, engine, UI/UX, platforms, safety
- [Cancer Lab plan](docs/CANCER_PLAN.md)
- [Human build plan](docs/HUMAN_PLAN.md)
- [Original idea](docs/VISION.md)
- [Data manifest](docs/DATA_MANIFEST.md), [accessibility audit](docs/ACCESSIBILITY.md), [privacy](PRIVACY.md), [changelog](CHANGELOG.md), [translating](docs/TRANSLATING.md)
- [TODO.md](TODO.md): the master list of what is done and what is left
- [South Africa plan](docs/SOUTH_AFRICA_PLAN.md), [science tools plan](docs/SCIENCE_TOOLS_PLAN.md)
- Website: [`site/`](site/index.html), with an in-browser demo (WebAssembly) built by the Pages workflow

## Contributing
Pull requests are welcome. Start with the plans in `docs/`, pick a small task and open an issue first for anything large. See `CONTRIBUTING.md`.

## Responsible use
Public reference data only. No medical advice. No lab protocols, synthesis-ready sequences or ordering exports.

## Licence
Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

## Develop
```
cargo test --all          # core, data and CLI
cargo run -p genome-cli -- --help
cd apps/desktop/src-tauri && cargo tauri dev   # desktop demo (needs Tauri prerequisites)
```
The desktop shell type-checks and passes clippy locally and in CI. App icons in `apps/desktop/src-tauri/icons` are placeholders; see `docs/RELEASING.md`.

## Data credits
Protein structures: AlphaFold Protein Structure Database (EMBL-EBI and Google DeepMind), CC BY 4.0.
3D viewer: Mol* (MIT), vendored in `apps/desktop/ui/vendor/molstar`.
