//! Factor cards: each way a genome can change is one small, self-contained type.
//! To add one, implement `Factor`, register it in `all()`, and add a test. See CONTRIBUTING.md.

use crate::edit::{Edit, EditedSequence};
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

pub(crate) fn revcomp(b: &[u8]) -> Vec<u8> {
    b.iter()
        .rev()
        .map(|&c| match c {
            b'A' => b'T',
            b'T' => b'A',
            b'C' => b'G',
            _ => b'C',
        })
        .collect()
}

/// Positions hit by a per-base chance, highest first (so edits do not shift later ones).
pub(crate) fn hits(len: usize, rate: f64, rng: &mut SplitMix64) -> Vec<usize> {
    let mut v: Vec<usize> = (0..len).filter(|_| rng.next_f64() < rate).collect();
    v.reverse();
    v
}

pub(crate) fn substitute_where(
    seq: &mut EditedSequence,
    rate: f64,
    seed: u64,
    pick: impl Fn(&[u8], usize) -> Option<(f64, u8)>,
) -> usize {
    let cur = seq.materialize();
    let mut rng = SplitMix64::new(seed);
    let subs: Vec<_> = (0..cur.len())
        .filter_map(|i| pick(&cur, i).map(|(boost, to)| (i, boost, to)))
        .filter(|&(_, boost, _)| rng.next_f64() < (rate * boost).min(1.0))
        .map(|(i, _, to)| (i, to))
        .collect();
    seq.apply_substitutions(subs)
        .expect("positions come from the sequence")
}

/// Tobacco-smoke chemicals bind G and leave G-to-T changes.
pub struct TobaccoSmoke;

impl Factor for TobaccoSmoke {
    fn id(&self) -> &'static str {
        "tobacco-smoke"
    }
    fn name(&self) -> &'static str {
        "Tobacco smoke"
    }
    fn summary(&self) -> &'static str {
        "Chemicals in smoke stick to the letter G, and copying then often writes T instead."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        substitute_where(seq, rate, seed, |c, i| {
            (c[i] == b'G').then_some((1.0, b'T'))
        })
    }
}

/// Alkylating chemicals modify G so that it is read as A.
pub struct AlkylatingAgent;

impl Factor for AlkylatingAgent {
    fn id(&self) -> &'static str {
        "alkylating-agent"
    }
    fn name(&self) -> &'static str {
        "Alkylating chemicals"
    }
    fn summary(&self) -> &'static str {
        "Some chemicals add a small group to G, which is then copied as A."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        substitute_where(seq, rate, seed, |c, i| {
            (c[i] == b'G').then_some((1.0, b'A'))
        })
    }
}

/// C turns into T more often when it is followed by G (a "CpG" site) because of methylation.
/// `boost` is how many times likelier; it is a setting, not a measured constant.
pub struct CpgMethylation {
    pub boost: f64,
}

impl Factor for CpgMethylation {
    fn id(&self) -> &'static str {
        "cpg-methylation"
    }
    fn name(&self) -> &'static str {
        "Methylated C to T at CpG"
    }
    fn summary(&self) -> &'static str {
        "A tagged C that sits before a G changes to T more often than other Cs."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let boost = self.boost;
        substitute_where(seq, rate, seed, move |c, i| {
            (c[i] == b'C').then(|| {
                (
                    if c.get(i + 1) == Some(&b'G') {
                        boost
                    } else {
                        1.0
                    },
                    b'T',
                )
            })
        })
    }
}

/// High-energy radiation breaks DNA; repair leaves small deletions or wrong letters.
pub struct IonisingRadiation;

impl Factor for IonisingRadiation {
    fn id(&self) -> &'static str {
        "ionising-radiation"
    }
    fn name(&self) -> &'static str {
        "Ionising radiation"
    }
    fn summary(&self) -> &'static str {
        "X-rays and gamma rays snap DNA; sloppy repair loses a few letters or swaps one."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len(), rate, &mut rng) {
            let edit = if rng.next_f64() < 0.7 {
                Edit::Delete {
                    pos,
                    len: 1 + (rng.next_u64() % 3) as usize,
                }
            } else {
                let base = (*b"ACGT")[(rng.next_u64() % 4) as usize];
                Edit::Substitute { pos, base }
            };
            if seq.apply(edit).is_ok() {
                n += 1;
            }
        }
        n
    }
}

/// Short repeated stretches (like CAGCAGCAG) are easy to mis-copy by one unit. `rate` is per repeat tract.
pub struct RepeatSlippage;

impl Factor for RepeatSlippage {
    fn id(&self) -> &'static str {
        "repeat-slippage"
    }
    fn name(&self) -> &'static str {
        "Repeat slippage"
    }
    fn summary(&self) -> &'static str {
        "When a short pattern repeats, the copier can lose its place and add or drop one copy."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let cur = seq.materialize();
        let mut rng = SplitMix64::new(seed);
        let mut tracts = Vec::new(); // (start, unit, copies)
        let mut i = 0;
        while i < cur.len() {
            let mut found = None;
            for u in 1..=6usize {
                if i + 3 * u > cur.len() {
                    break;
                }
                let mut k = 1;
                while i + (k + 1) * u <= cur.len()
                    && cur[i + k * u..i + (k + 1) * u] == cur[i..i + u]
                {
                    k += 1;
                }
                if k >= 3 {
                    found = Some((u, k));
                    break;
                }
            }
            match found {
                Some((u, k)) => {
                    tracts.push((i, u, k));
                    i += u * k;
                }
                None => i += 1,
            }
        }
        let mut n = 0;
        for &(start, u, k) in tracts.iter().rev() {
            if rng.next_f64() >= rate {
                continue;
            }
            let gain = rng.next_f64() < 0.5;
            let edit = if gain {
                Edit::Insert {
                    pos: start + u * k,
                    bases: cur[start..start + u].to_vec(),
                }
            } else {
                Edit::Delete { pos: start, len: u }
            };
            if seq.apply(edit).is_ok() {
                n += 1;
            }
        }
        n
    }
}

/// A jumping gene lands in the sequence. The element here is a made-up placeholder, not a real one.
pub struct TransposonInsertion;

pub const PLACEHOLDER_ELEMENT: &[u8] = b"GATTACAGATTACA";

impl Factor for TransposonInsertion {
    fn id(&self) -> &'static str {
        "transposon-insertion"
    }
    fn name(&self) -> &'static str {
        "Jumping gene"
    }
    fn summary(&self) -> &'static str {
        "A mobile piece of DNA copies itself into a new spot (placeholder piece used here)."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len() + 1, rate, &mut rng) {
            if seq
                .apply(Edit::Insert {
                    pos,
                    bases: PLACEHOLDER_ELEMENT.to_vec(),
                })
                .is_ok()
            {
                n += 1;
            }
        }
        n
    }
}

/// Blocks of 5 to 20 letters get duplicated or deleted. `rate` is per base (start of a block).
pub struct BlockDuplicationDeletion;

impl Factor for BlockDuplicationDeletion {
    fn id(&self) -> &'static str {
        "block-dup-del"
    }
    fn name(&self) -> &'static str {
        "Duplications and deletions"
    }
    fn summary(&self) -> &'static str {
        "A stretch of DNA is copied twice or lost, changing how much of it the genome carries."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len(), rate, &mut rng) {
            let len = 5 + (rng.next_u64() % 16) as usize;
            let cur = seq.materialize();
            if pos + len > cur.len() {
                continue;
            }
            let edit = if rng.next_f64() < 0.5 {
                Edit::Insert {
                    pos: pos + len,
                    bases: cur[pos..pos + len].to_vec(),
                }
            } else {
                Edit::Delete { pos, len }
            };
            if seq.apply(edit).is_ok() {
                n += 1;
            }
        }
        n
    }
}

/// A block of 5 to 20 letters is flipped around (reverse complement). `rate` is per base.
pub struct Inversion;

impl Factor for Inversion {
    fn id(&self) -> &'static str {
        "inversion"
    }
    fn name(&self) -> &'static str {
        "Inversion"
    }
    fn summary(&self) -> &'static str {
        "A stretch of DNA is cut out, turned around and put back."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len(), rate, &mut rng) {
            let len = 5 + (rng.next_u64() % 16) as usize;
            let cur = seq.materialize();
            if pos + len > cur.len() {
                continue;
            }
            let flipped = revcomp(&cur[pos..pos + len]);
            if flipped == cur[pos..pos + len] {
                continue; // a palindrome: nothing changes
            }
            let ok = seq.apply(Edit::Delete { pos, len }).is_ok()
                && seq
                    .apply(Edit::Insert {
                        pos,
                        bases: flipped,
                    })
                    .is_ok();
            if ok {
                n += 1;
            }
        }
        n
    }
}

/// Every available factor card.
pub fn all() -> Vec<Box<dyn Factor>> {
    let mut v: Vec<Box<dyn Factor>> = vec![
        Box::new(ReplicationError),
        Box::new(SpontaneousDeamination),
        Box::new(UvLight),
        Box::new(TobaccoSmoke),
        Box::new(AlkylatingAgent),
        Box::new(CpgMethylation { boost: 10.0 }),
        Box::new(IonisingRadiation),
        Box::new(RepeatSlippage),
        Box::new(TransposonInsertion),
        Box::new(BlockDuplicationDeletion),
        Box::new(Inversion),
    ];
    use crate::factors_more::*;
    for c in context_cards() {
        v.push(Box::new(c));
    }
    v.push(Box::new(UvDouble));
    v.push(Box::new(Intercalator));
    v.push(Box::new(MismatchRepairLoss));
    v.push(Box::new(MicrohomologyDeletion));
    v.push(Box::new(SmallTandemDuplication));
    v.push(Box::new(Chromothripsis));
    v.push(Box::new(ViralIntegration));
    v.push(Box::new(GeneConversion));
    v.push(Box::new(CutAndRepair));
    v.push(Box::new(AgeingClock));
    v
}
