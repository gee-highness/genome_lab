//! Data access. AlphaFold DB (EMBL-EBI + Google DeepMind) predictions are CC BY 4.0:
//! always credit "AlphaFold Protein Structure Database" where they are shown.

mod alphafold;
mod genes;

pub use alphafold::{
    confidence_band, fetch_pdb, fetch_prediction, parse_plddt, sequence_matches, Band, DataError,
    Prediction,
};
pub use genes::{gene, genes, Gene};
