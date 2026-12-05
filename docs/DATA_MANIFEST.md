# Data manifest

Every dataset used or planned, with version, licence and the credit to show. Update this file in the same pull request that adds or changes data. Scripts that fetch data must record version and date.

## In use now
| Dataset | What we use it for | Version / date | Licence | Credit text | Where |
|---|---|---|---|---|---|
| AlphaFold Protein Structure Database (EMBL-EBI and Google DeepMind) | Predicted 3D structures and per-residue confidence (pLDDT), fetched live | model v6 (HBB entry, checked 2026-12-04) | CC BY 4.0 | "AlphaFold Protein Structure Database (EMBL-EBI and Google DeepMind), CC BY 4.0" | `crates/genome-data/src/alphafold.rs` |
| Ensembl REST (GRCh38) | Coding sequences (CDS) of canonical transcripts for the bundled genes (HBB, INS, TP53, HBA1, KRAS, CFTR, BRCA1, MB, GCG, PTEN) | fetched 2026-12-04, see `genes.json` `fetched` | Ensembl data is freely available; see https://www.ensembl.org/info/about/legal/ | "Ensembl (GRCh38)" | `crates/genome-data/data/genes.json`, `scripts/fetch_genes.py` |
| UniProt | Protein sequences used to verify every bundled CDS translates exactly; accession numbers | fetched 2026-12-04 | CC BY 4.0 | "UniProt" | same |
| Mol* viewer (software) | 3D protein viewer | 5.13.1 | MIT | "Mol* (MIT)" | `apps/desktop/ui/vendor/molstar` |

## Planned (not yet used)
| Dataset | Planned use | Licence note (check before use) |
|---|---|---|
| NCBI RefSeq / T2T-CHM13 | reference genomes | public domain / open |
| gnomAD, 1000 Genomes, ClinVar | variant frequencies and clinical significance | open; follow each terms page |
| GTEx, Human Protein Atlas, Human Cell Atlas | tissue and cell data | open; HPA is CC BY-SA 3.0 (share-alike) |
| AlphaMissense, AlphaGenome | variant and regulatory effect scores | check terms; some are non-commercial |
| TCGA / GDC, PCAWG, DepMap, GENIE | cancer genomes and dependencies | some tiers are controlled access: apply officially, never redistribute |
| COSMIC, OncoKB, KEGG, DrugBank, OMIM | mutational signatures, annotations, pathways, drugs | licensed for commercial use: keep as optional add-ons |

## Rules
1. Open or properly licensed data only. Controlled-access data is never committed or redistributed.
2. No data from a real, named person.
3. Show the credit text wherever the data appears in the app.
4. Teaching-model rates (factor cards) are labelled `RoughEstimate`: they are chosen by the user and are not measurements.

## Live sources (fetched only when the user asks)
| Source | What | Licence / terms | Code |
|---|---|---|---|
| Ensembl REST (live) | Any protein-coding gene in any Ensembl species: canonical CDS, protein translated locally, Swiss-Prot accession from Ensembl cross-references | Ensembl data is freely available | `crates/genome-data/src/ensembl.rs` |
| ESMFold (Meta AI, ESM Metagenomic Atlas API) | Predicted shape of a changed protein (up to 400 amino acids); only the amino-acid sequence is sent | Public API; predictions are approximate | `crates/genome-data/src/alphafold.rs` (`fold_sequence`) |

