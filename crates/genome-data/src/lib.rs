//! Data access. AlphaFold DB (EMBL-EBI + Google DeepMind) predictions are CC BY 4.0:
//! always credit "AlphaFold Protein Structure Database" where they are shown.

mod alphafold;
mod ensembl;
mod genes;
mod hotspots;
mod rmsd;

pub use alphafold::{
    confidence_band, fetch_pdb, fetch_prediction, fold_sequence, parse_plddt, sequence_matches,
    Band, DataError, Prediction, ESMFOLD_MAX,
};
pub use ensembl::{fetch_gene, SPECIES};
pub use genes::{gene, genes, Gene};
pub use hotspots::{dna_change, Hotspot, HOTSPOTS};
pub use rmsd::ca_rmsd;
