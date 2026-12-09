# Comprehensive plan: from 13 genes to a full biology sandbox

Vision (from the start): load real genomes, change a letter, a gene or the environment, and follow the effect from DNA to protein to cell to body to population; playable by a 5-year-old, useful to a lab scientist; every platform; offline first; open source.

## Where we are
13 bundled genes, 24 labs, 26 lessons, 25 exam questions, any protein-coding gene from 14 species online, web + desktop, teacher tools. Gaps: depth of content (few genes, no whole genomes), the cell/tissue/body levels are pictures not models, little beyond human genetics, few learners' paths, no mobile app.

## Phase 1: Gene and genome content (biggest gap)
- **G1 Gene library of 300+ genes**: curated sets with teaching notes: syllabus genes (all genetics-textbook examples), metabolism, immunity, blood, vision, pigmentation, lactase, drug-handling (CYP family), cancer drivers (top 100), disease genes common in Southern Africa (sickle cell, G6PD, HIV-linked CCR5, TB susceptibility, malaria). Build by script (`fetch_genes.py` list + UniProt check); each gene: summary, normal function, known variants (ClinVar), structure offline. Size budget: gene file ~3 MB, structures as an optional **content pack**.
- **G2 Content packs** (downloadable, checksummed like the Evidence pack): Core (13 genes, shipped), Human 300, Cancer 100, Model organisms, Plants and crops, Microbes and viruses, Southern Africa health. Install by USB or online; works offline after.
- **G3 Whole-genome views**: chromosome browser for any region (Ensembl, cached), exons/introns, variants track, gene density, GC content; small genomes complete and bundled (E. coli, yeast, SARS-CoV-2, phage lambda, mitochondrion, Arabidopsis chromosome); human via region fetch.
- **G4 Comparative genomics**: tree and alignment for any gene across 100+ species, conserved regions, synteny view.
- **G5 Organisms**: plants and crops (maize, rice, wheat, cassava, sorghum), livestock, bacteria (E. coli, TB, cholera), viruses (HIV, SARS-CoV-2, influenza), parasites (Plasmodium), model organisms. Species cards with facts.

## Phase 2: Following the effect up the levels
- **L1 Cell model**: simple cell simulation (transcription, translation, enzyme activity, metabolism flux) where a gene change alters a pathway (sickle haemoglobin, lactase, PKU, CF chloride channel).
- **L2 Body model**: phenotype from genotype for teaching traits; tissue and organ pictures linked to genes (expression atlas: GTEx/HPA summaries as a content pack).
- **L3 Environment**: temperature, diet, UV, antibiotics, malaria, altitude as factors that change selection and expression (extends the 32 factor cards and populations).
- **L4 Population and evolution**: more scenarios (founder effects in real populations, selection scans, ancestry concepts without personal DNA), speciation, phylogeny of humans.
- **L5 Medicine concepts**: more pharmacogenomics, inheritance of common diseases, vaccines and immunity labs, antibiotics and resistance, cancer evolution, gene therapy concepts. Information only.

## Phase 3: Learning paths for every user
- **P1 Age bands**: 5-7 (stories, big buttons, sounds), 8-12, 13-15, 16-18, undergraduate, researcher; each with its own start screen and vocabulary.
- **P2 Curricula**: verify against official documents with teachers (CAPS Gr 4-12, EGCSE, IEB, TVET, Cambridge, IB, AP); grow lessons to 100+ and exam questions to 200+.
- **P3 Games and challenges**: puzzles, "fix the gene", daily challenge, badges, classroom competitions (local, no accounts).
- **P4 Narration and languages**: audio narration, siSwati, isiZulu, isiXhosa, Afrikaans, Sesotho, Setswana (native speakers), plus es/fr/pt content; refactor Learn/Labs strings into translation files first.

## Phase 4: Researcher tools
- **R1** Import your own FASTA/GFF/VCF (public or synthetic data only), variant annotation from bundled/Evidence packs, export CSV/JSON (no synthesis exports).
- **R2** Batch experiments and scripting (Python package, notebooks, CLI), reproducible run files.
- **R3** Structure tools: compare mutants (ESMFold), contact maps, conservation overlay.
- **R4** Plugin system: community labs and content packs with review rules and safety checklist.

## Phase 5: Platforms and quality
- Mobile app (Android first; iOS needs your Apple account), tablet layouts, kiosk and USB images.
- Performance for low-end devices; automated screenshot and axe tests in CI; manual screen-reader and keyboard-3D work.
- Release: signed installers, auto-update of content packs, Zenodo DOI, website refresh with docs per lab.

## Order of work (each step shippable)
1. **Content pack format + G1/G2** (gene library, 300 genes, packs, UI picker with search and categories).
2. **G3/G5 small genomes and organisms** with the region browser.
3. **L1 cell model** for 5 flagship genes, then L2/L3.
4. **P1 age bands** and P3 games; verify curricula with teachers (needs you).
5. **R1-R4** and mobile.

## Rules that stay
Public data only, no personal DNA, no medical advice, no synthesis or ordering exports, no drug design, evidence labels on every model, offline first.

## Needs from the owner
Teachers/subject advisers to verify syllabi, native-speaker reviewers, Apple/Google/Windows signing accounts, MoET contact.
