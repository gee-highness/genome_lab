//! Factor cards: each way a genome can change is one small, self-contained type.
//! To add one, implement `Factor`, register it in `all()`, and add a test. See CONTRIBUTING.md.

use crate::edit::EditedSequence;
use crate::rng::SplitMix64;

/// How far to trust a factor's model. Shown in the UI next to every result.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Evidence {
    /// Directly measured in experiments.
    Measured,
    /// A model checked against measurements.
    ValidatedModel,
    /// A simple teaching model; rates are chosen by the user, not measured.
    RoughEstimate,
}

pub trait Factor {
    fn id(&self) -> &'static str;
    fn name(&self) -> &'static str;
    /// One plain sentence for the card.
    fn summary(&self) -> &'static str;
    fn evidence(&self) -> Evidence;
    /// Apply the factor. `rate` is the chance per eligible base (0 to 1). Same seed = same result.
    /// Returns how many bases changed.
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize;
}

fn is_pyrimidine(b: u8) -> bool {
    b == b'C' || b == b'T'
}

/// Any base can be copied wrongly. Changes a base to a different random base.
pub struct ReplicationError;

impl Factor for ReplicationError {
    fn id(&self) -> &'static str {
        "replication-error"
    }
    fn name(&self) -> &'static str {
        "Copying errors"
    }
    fn summary(&self) -> &'static str {
        "When DNA is copied, the copier sometimes puts in the wrong letter."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        seq.mutate_random(rate, seed)
    }
}

/// C slowly turns into a letter the cell reads as T.
pub struct SpontaneousDeamination;

impl Factor for SpontaneousDeamination {
    fn id(&self) -> &'static str {
        "spontaneous-deamination"
    }
    fn name(&self) -> &'static str {
        "Spontaneous C to T"
    }
    fn summary(&self) -> &'static str {
        "The letter C can lose a small chemical group on its own and then reads as T."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let cur = seq.materialize();
        let mut rng = SplitMix64::new(seed);
        let subs: Vec<_> = cur
            .iter()
            .enumerate()
            .filter(|&(_, &b)| b == b'C')
            .filter(|_| rng.next_f64() < rate)
            .map(|(i, _)| (i, b'T'))
            .collect();
        seq.apply_substitutions(subs)
            .expect("positions come from the sequence")
    }
}

/// Sunlight joins neighbouring C/T letters, and repair then tends to write C as T there.
pub struct UvLight;

impl Factor for UvLight {
    fn id(&self) -> &'static str {
        "uv-light"
    }
    fn name(&self) -> &'static str {
        "Ultraviolet light"
    }
    fn summary(&self) -> &'static str {
        "UV light damages C or T letters that sit next to another C or T, which leaves C-to-T changes."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let cur = seq.materialize();
        let mut rng = SplitMix64::new(seed);
        let subs: Vec<_> = (0..cur.len())
            .filter(|&i| cur[i] == b'C')
            .filter(|&i| {
                (i > 0 && is_pyrimidine(cur[i - 1]))
                    || (i + 1 < cur.len() && is_pyrimidine(cur[i + 1]))
            })
            .filter(|_| rng.next_f64() < rate)
            .map(|i| (i, b'T'))
            .collect();
        seq.apply_substitutions(subs)
            .expect("positions come from the sequence")
    }
}

/// Every available factor card.
pub fn all() -> Vec<Box<dyn Factor>> {
    vec![
        Box::new(ReplicationError),
        Box::new(SpontaneousDeamination),
        Box::new(UvLight),
    ]
}
