//! Genome Lab core: a genome is a reference plus a log of edits ("git for DNA").
//! Phase 0 scope: store, edit, translate, classify a point mutation, seeded random mutation.

mod codon;
pub mod cross;
mod edit;
pub mod evolution;
pub mod factors;
pub mod factors_more;
pub mod population;
mod rng;
pub mod stats;

pub use codon::{classify_substitution, translate, Effect};
pub use edit::{Edit, EditError, EditedSequence};
pub use rng::SplitMix64;
