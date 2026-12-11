//! Data access. AlphaFold DB (EMBL-EBI + Google DeepMind) predictions are CC BY 4.0:
//! always credit "AlphaFold Protein Structure Database" where they are shown.

mod alphafold;
mod cbioportal;
mod chembl;
mod clinvar;
mod ensembl;
pub mod evidence;
mod genes;
mod hotspots;
pub mod http;
mod offline;
mod rmsd;

pub use alphafold::{
    confidence_band, fetch_pdb, fetch_prediction, fold_sequence, matching_prefix, parse_plddt,
    sequence_matches, Band, DataError, Prediction, ESMFOLD_MAX,
};
pub use cbioportal::{
    cancer_studies, gene_mutations, CancerStudy, GeneSummary, PositionCount, CBIO_CREDIT,
};
pub use chembl::{known_drugs, KnownDrug, CHEMBL_CREDIT};
pub use clinvar::{hgvs_protein, lookup as clinvar_lookup, ClinVarRecord, CLINVAR_CREDIT};
pub use ensembl::{fetch_gene, SPECIES};
pub use genes::{core_genes, gene, genes, Gene, CORE_GENES};
pub use hotspots::{dna_change, Hotspot, HOTSPOTS};
pub use offline::bundled_count;
pub use rmsd::ca_rmsd;
