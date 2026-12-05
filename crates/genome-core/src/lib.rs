//! Genome Lab core: a genome is a reference plus a log of edits ("git for DNA").
//! Phase 0 scope: store, edit, translate, classify a point mutation, seeded random mutation.

pub mod align;
mod codon;
pub mod cross;
pub mod dihybrid;
mod edit;
pub mod evolution;
pub mod factors;
pub mod factors_more;
pub mod gel;
pub mod hw;
pub mod meiosis;
pub mod pedigree;
pub mod polygenic;
pub mod population;
mod rng;
pub mod sample;
pub mod scenarios;
pub mod stats;

pub use codon::{classify_substitution, translate, Effect};
pub use edit::{Edit, EditError, EditedSequence};
pub use rng::SplitMix64;
