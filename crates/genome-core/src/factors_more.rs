//! More factor cards, each modelled on a documented mutation process (many match a COSMIC
//! mutational signature). All are teaching models: the rate is the user's choice, not a measurement.
use crate::edit::{Edit, EditedSequence};
use crate::factors::{hits, revcomp, substitute_where, Evidence, Factor};
use crate::rng::SplitMix64;

fn at(cur: &[u8], i: usize, off: isize) -> u8 {
    let j = i as isize + off;
    if j < 0 || j as usize >= cur.len() {
        b'N'
    } else {
        cur[j as usize]
    }
}

type Rule = fn(&[u8], usize) -> Option<u8>;

/// A card that changes one letter into another in a given neighbourhood.
pub struct ContextCard {
    pub id: &'static str,
    pub name: &'static str,
    pub summary: &'static str,
    pub rule: Rule,
}

impl Factor for ContextCard {
    fn id(&self) -> &'static str {
        self.id
    }
    fn name(&self) -> &'static str {
        self.name
    }
    fn summary(&self) -> &'static str {
        self.summary
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let rule = self.rule;
        substitute_where(seq, rate, seed, |cur, i| rule(cur, i).map(|to| (1.0, to)))
    }
}

fn w(b: u8) -> bool {
    b == b'A' || b == b'T'
}
fn r(b: u8) -> bool {
    b == b'A' || b == b'G'
}

pub fn context_cards() -> Vec<ContextCard> {
    vec![
        ContextCard {
            id: "oxidative-damage",
            name: "Oxidative damage",
            summary: "Reactive oxygen turns G into 8-oxo-G, which is copied as if it were T, leaving G-to-T (and C-to-A on the other strand).",
            rule: |c, i| match c[i] { b'G' => Some(b'T'), b'C' => Some(b'A'), _ => None },
        },
        ContextCard {
            id: "aflatoxin",
            name: "Aflatoxin (mould on stored food)",
            summary: "A toxin from mould on badly stored grain and nuts binds G, mostly where G follows C, leaving G-to-T.",
            rule: |c, i| match (c[i], at(c, i, -1), at(c, i, 1)) {
                (b'G', b'C', _) => Some(b'T'),
                (b'C', _, b'G') => Some(b'A'),
                _ => None,
            },
        },
        ContextCard {
            id: "aristolochic-acid",
            name: "Aristolochic acid (some herbal remedies)",
            summary: "A plant chemical binds A and leaves A-to-T changes; it is linked to kidney and liver cancers.",
            rule: |c, i| match c[i] { b'A' => Some(b'T'), b'T' => Some(b'A'), _ => None },
        },
        ContextCard {
            id: "apobec",
            name: "APOBEC enzymes",
            summary: "Virus-fighting enzymes edit C in a TCA or TCT neighbourhood into T or G; a major source of changes in many cancers.",
            rule: |c, i| {
                if c[i] == b'C' && at(c, i, -1) == b'T' && w(at(c, i, 1)) {
                    Some(if i % 2 == 0 { b'T' } else { b'G' })
                } else if c[i] == b'G' && at(c, i, 1) == b'A' && w(at(c, i, -1)) {
                    Some(if i % 2 == 0 { b'A' } else { b'C' })
                } else {
                    None
                }
            },
        },
        ContextCard {
            id: "pole-proofreading",
            name: "Broken proofreading (POLE)",
            summary: "When the copier's own spell-checker is broken, C in a TCT neighbourhood is often copied as A.",
            rule: |c, i| match (at(c, i, -1), c[i], at(c, i, 1)) {
                (b'T', b'C', b'T') => Some(b'A'),
                (b'A', b'G', b'A') => Some(b'T'),
                _ => None,
            },
        },
        ContextCard {
            id: "hydroxylamine",
            name: "Hydroxylamine",
            summary: "A lab chemical that changes C so it pairs like T, giving only C-to-T changes.",
            rule: |c, i| (c[i] == b'C').then_some(b'T'),
        },
        ContextCard {
            id: "base-analog",
            name: "Base look-alike (5-bromouracil)",
            summary: "A fake letter that looks like T sometimes pairs like C, swapping A-T pairs for G-C pairs.",
            rule: |c, i| match c[i] { b'T' => Some(b'C'), b'A' => Some(b'G'), _ => None },
        },
        ContextCard {
            id: "nitrous-acid",
            name: "Nitrous acid",
            summary: "Removes a chemical group from A and C, so A is read as G and C as T.",
            rule: |c, i| match c[i] { b'A' => Some(b'G'), b'C' => Some(b'T'), _ => None },
        },
        ContextCard {
            id: "heat-depurination",
            name: "Heat (lost letters)",
            summary: "Heat knocks A and G off the DNA backbone; the gap is filled with a guess, often A.",
            rule: |c, i| match c[i] { b'G' => Some(b'A'), b'A' => Some(b'T'), _ => None },
        },
        ContextCard {
            id: "somatic-hypermutation",
            name: "Antibody fine-tuning (AID)",
            summary: "Immune cells deliberately change C in an A/T-then-A/G-before-C neighbourhood to make better antibodies.",
            rule: |c, i| (c[i] == b'C' && r(at(c, i, -1)) && w(at(c, i, -2))).then_some(b'T'),
        },
        ContextCard {
            id: "platinum-chemo",
            name: "Platinum chemotherapy",
            summary: "Cisplatin-type drugs cross-link neighbouring letters, leaving C-to-T where C sits next to C or T.",
            rule: |c, i| (c[i] == b'C' && matches!(at(c, i, -1), b'C' | b'T')).then_some(b'T'),
        },
    ]
}

/// UV can change two neighbouring Cs at once (CC to TT). `rate` is per CC pair.
pub struct UvDouble;
impl Factor for UvDouble {
    fn id(&self) -> &'static str {
        "uv-double"
    }
    fn name(&self) -> &'static str {
        "UV double change"
    }
    fn summary(&self) -> &'static str {
        "Strong UV can change two neighbouring Cs into two Ts in one go, a fingerprint of sun damage."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let cur = seq.materialize();
        let mut rng = SplitMix64::new(seed);
        let mut subs = Vec::new();
        let mut i = 0;
        while i + 1 < cur.len() {
            if cur[i] == b'C' && cur[i + 1] == b'C' && rng.next_f64() < rate {
                subs.push((i, b'T'));
                subs.push((i + 1, b'T'));
                i += 2;
            } else {
                i += 1;
            }
        }
        let n = subs.len() / 2;
        seq.apply_substitutions(subs)
            .expect("positions come from the sequence");
        n
    }
}

/// Acridine-type dyes slip between letters: one letter is added or lost, shifting the reading frame.
pub struct Intercalator;
impl Factor for Intercalator {
    fn id(&self) -> &'static str {
        "intercalator"
    }
    fn name(&self) -> &'static str {
        "Wedge-in dye (frameshift)"
    }
    fn summary(&self) -> &'static str {
        "Flat dye molecules wedge between letters, so one letter is added or lost and every word after it is read wrong."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len(), rate, &mut rng) {
            let cur = seq.materialize();
            let e = if rng.next_f64() < 0.5 {
                Edit::Insert {
                    pos,
                    bases: vec![cur[pos]],
                }
            } else {
                Edit::Delete { pos, len: 1 }
            };
            if seq.apply(e).is_ok() {
                n += 1;
            }
        }
        n
    }
}

/// Runs of the same letter (4 or more) grow or shrink by one, as when mismatch repair is broken.
pub struct MismatchRepairLoss;
impl Factor for MismatchRepairLoss {
    fn id(&self) -> &'static str {
        "mmr-deficiency"
    }
    fn name(&self) -> &'static str {
        "Broken mismatch repair"
    }
    fn summary(&self) -> &'static str {
        "Without the mismatch-repair team, runs like AAAAA gain or lose a letter far more often (microsatellite instability)."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let cur = seq.materialize();
        let mut rng = SplitMix64::new(seed);
        let mut runs = Vec::new();
        let mut i = 0;
        while i < cur.len() {
            let mut j = i;
            while j < cur.len() && cur[j] == cur[i] {
                j += 1;
            }
            if j - i >= 4 {
                runs.push((i, j - i));
            }
            i = j;
        }
        let mut n = 0;
        for &(start, len) in runs.iter().rev() {
            if rng.next_f64() >= rate {
                continue;
            }
            let e = if rng.next_f64() < 0.5 {
                Edit::Insert {
                    pos: start + len,
                    bases: vec![cur[start]],
                }
            } else {
                Edit::Delete { pos: start, len: 1 }
            };
            if seq.apply(e).is_ok() {
                n += 1;
            }
        }
        n
    }
}

/// A break repaired by joining at a short matching stretch deletes the letters in between.
pub struct MicrohomologyDeletion;
impl Factor for MicrohomologyDeletion {
    fn id(&self) -> &'static str {
        "microhomology-deletion"
    }
    fn name(&self) -> &'static str {
        "Deletions at short matches"
    }
    fn summary(&self) -> &'static str {
        "When the careful break-repair kit (like BRCA1) is missing, cells glue breaks at short matching bits and lose the letters between."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len(), rate, &mut rng) {
            let cur = seq.materialize();
            // find the nearest repeat of the 2 letters at `pos`, 3 to 25 letters downstream
            if pos + 2 > cur.len() {
                continue;
            }
            let m = &cur[pos..pos + 2];
            let found =
                (3..=25).find(|&d| pos + d + 2 <= cur.len() && &cur[pos + d..pos + d + 2] == m);
            if let Some(d) = found {
                if seq.apply(Edit::Delete { pos, len: d }).is_ok() {
                    n += 1;
                }
            }
        }
        n
    }
}

/// A short stretch (2 to 10 letters) is copied twice, side by side.
pub struct SmallTandemDuplication;
impl Factor for SmallTandemDuplication {
    fn id(&self) -> &'static str {
        "tandem-duplication"
    }
    fn name(&self) -> &'static str {
        "Small side-by-side copies"
    }
    fn summary(&self) -> &'static str {
        "A few letters get copied twice in a row, making the gene a little longer."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len(), rate, &mut rng) {
            let len = 2 + (rng.next_u64() % 9) as usize;
            let cur = seq.materialize();
            if pos + len > cur.len() {
                continue;
            }
            if seq
                .apply(Edit::Insert {
                    pos: pos + len,
                    bases: cur[pos..pos + len].to_vec(),
                })
                .is_ok()
            {
                n += 1;
            }
        }
        n
    }
}

/// One catastrophic event: a region shatters and is stitched back in a random order,
/// some pieces flipped and some lost. `rate` is the chance the event happens at all.
pub struct Chromothripsis;
impl Factor for Chromothripsis {
    fn id(&self) -> &'static str {
        "chromothripsis"
    }
    fn name(&self) -> &'static str {
        "Shattering (chromothripsis)"
    }
    fn summary(&self) -> &'static str {
        "In one disaster a stretch of DNA shatters into pieces that are glued back in the wrong order; seen in some cancers."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let cur = seq.materialize();
        if cur.len() < 40 || rng.next_f64() >= rate {
            return 0;
        }
        let start = (rng.next_u64() as usize) % (cur.len() / 2);
        let end = (start + cur.len() / 3).min(cur.len());
        let pieces = 3 + (rng.next_u64() % 6) as usize;
        let mut cuts: Vec<usize> = (0..pieces - 1)
            .map(|_| start + 1 + (rng.next_u64() as usize) % (end - start - 1))
            .collect();
        cuts.sort_unstable();
        cuts.dedup();
        let mut bounds = vec![start];
        bounds.extend(cuts);
        bounds.push(end);
        let mut frags: Vec<Vec<u8>> = bounds
            .windows(2)
            .map(|w| cur[w[0]..w[1]].to_vec())
            .collect();
        for k in (1..frags.len()).rev() {
            let j = (rng.next_u64() as usize) % (k + 1);
            frags.swap(k, j);
        }
        let mut out = Vec::new();
        for f in frags {
            let roll = rng.next_f64();
            if roll < 0.2 {
                continue;
            } // lost
            if roll < 0.6 {
                out.extend(revcomp(&f));
            } else {
                out.extend(f);
            }
        }
        if seq
            .apply(Edit::Delete {
                pos: start,
                len: end - start,
            })
            .is_err()
        {
            return 0;
        }
        if !out.is_empty() {
            let _ = seq.apply(Edit::Insert {
                pos: start,
                bases: out,
            });
        }
        1
    }
}

/// A placeholder stands in for virus DNA (as with HPV in cervical cancer). Not a real viral sequence.
pub const PLACEHOLDER_VIRUS: &[u8] = b"ACGTTGCAACGTTGCA";
pub struct ViralIntegration;
impl Factor for ViralIntegration {
    fn id(&self) -> &'static str {
        "viral-integration"
    }
    fn name(&self) -> &'static str {
        "Virus DNA insertion"
    }
    fn summary(&self) -> &'static str {
        "Some viruses (like HPV or hepatitis B) paste their DNA into ours and can break a gene; a made-up placeholder piece is used here."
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
                    bases: PLACEHOLDER_VIRUS.to_vec(),
                })
                .is_ok()
            {
                n += 1;
            }
        }
        n
    }
}

/// A short stretch is overwritten with a copy of another stretch of the same sequence.
pub struct GeneConversion;
impl Factor for GeneConversion {
    fn id(&self) -> &'static str {
        "gene-conversion"
    }
    fn name(&self) -> &'static str {
        "Gene conversion"
    }
    fn summary(&self) -> &'static str {
        "During repair, a stretch of DNA is overwritten with a copy of a similar stretch from elsewhere."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let cur = seq.materialize();
        let mut subs = Vec::new();
        let mut n = 0;
        for pos in hits(cur.len(), rate, &mut rng) {
            let len = 5 + (rng.next_u64() % 16) as usize;
            if pos + len > cur.len() || cur.len() < 2 * len {
                continue;
            }
            let src = (rng.next_u64() as usize) % (cur.len() - len);
            for k in 0..len {
                if cur[src + k] != cur[pos + k] {
                    subs.push((pos + k, cur[src + k]));
                }
            }
            n += 1;
        }
        subs.sort_unstable();
        subs.dedup_by_key(|s| s.0);
        seq.apply_substitutions(subs)
            .expect("positions come from the sequence");
        n
    }
}

/// Concept only: a cut at a random spot repaired messily (small loss or one extra letter).
/// Shows why cut-and-repair editing leaves varied results. No guide design.
pub struct CutAndRepair;
impl Factor for CutAndRepair {
    fn id(&self) -> &'static str {
        "cut-and-repair"
    }
    fn name(&self) -> &'static str {
        "Cut and messy repair (concept)"
    }
    fn summary(&self) -> &'static str {
        "A cut in both strands is often glued back with a few letters lost or one added; this is why gene-editing outcomes vary."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let mut n = 0;
        for pos in hits(seq.len(), rate, &mut rng) {
            let cur = seq.materialize();
            let e = if rng.next_f64() < 0.3 {
                Edit::Insert {
                    pos,
                    bases: vec![cur[pos]],
                }
            } else {
                Edit::Delete {
                    pos,
                    len: (1 + (rng.next_u64() % 10) as usize).min(cur.len() - pos),
                }
            };
            if seq.apply(e).is_ok() {
                n += 1;
            }
        }
        n
    }
}

/// Clock-like ageing: CpG C-to-T (signature 1) plus a slow, even background (signature 5).
pub struct AgeingClock;
impl Factor for AgeingClock {
    fn id(&self) -> &'static str {
        "ageing-clock"
    }
    fn name(&self) -> &'static str {
        "Ageing (the clock)"
    }
    fn summary(&self) -> &'static str {
        "Every year of life adds changes at a steady pace, mostly C-to-T before a G plus a thin even sprinkle elsewhere."
    }
    fn evidence(&self) -> Evidence {
        Evidence::RoughEstimate
    }
    fn apply(&self, seq: &mut EditedSequence, rate: f64, seed: u64) -> usize {
        let a = substitute_where(seq, rate, seed, |c, i| {
            (c[i] == b'C' && at(c, i, 1) == b'G').then_some((1.0, b'T'))
        });
        a + substitute_where(seq, rate * 0.1, seed ^ 0x5bd1e995, |c, i| {
            Some((
                1.0,
                match c[i] {
                    b'A' => b'G',
                    b'C' => b'T',
                    b'G' => b'A',
                    _ => b'C',
                },
            ))
        })
    }
}
