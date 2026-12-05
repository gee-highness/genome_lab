# Genome Lab

An open-source sandbox for genomes. Load real genomes, change a letter, a gene or the environment, and follow the effect from DNA to protein to cell to body to population. Built to be playable by a child and useful to a lab.

**Status:** early development. No installers are released yet. Working today:
- Rust core: one-letter edits, 11 mutation factor cards, a drift-and-selection evolution model
- 10 bundled human genes checked against UniProt, plus any gene from any Ensembl species fetched live
- Desktop app (Tauri): gene picker, cancer hotspot presets, factor lab, evolution chart, AlphaFold confidence and 3D viewer, predicted shape of the changed protein (ESMFold) with a shape-difference score
- English and Spanish, command-line tool, WebAssembly build and a website with an in-browser demo

## Planned platforms
Windows, macOS, Linux, Android, iOS and web (one shared Rust core, Tauri shell).

## Docs
- [Genome Lab plan](docs/GENOME_LAB_PLAN.md): features, engine, UI/UX, platforms, safety
- [Cancer Lab plan](docs/CANCER_PLAN.md)
- [Human build plan](docs/HUMAN_PLAN.md)
- [Original idea](docs/VISION.md)
- [Data manifest](docs/DATA_MANIFEST.md) and [accessibility audit](docs/ACCESSIBILITY.md)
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
