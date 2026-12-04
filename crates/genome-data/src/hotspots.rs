//! A short list of widely reported cancer hotspot variants, to try in the lab.
//! Positions are protein numbering with Met = 1. Each entry is checked against the bundled
//! protein by a test. This is education, not a clinical annotation or medical advice.
use crate::genes::gene;
use genome_core::{classify_substitution, Effect};

pub struct Hotspot {
    pub gene: &'static str,
    pub from: char,
    pub position: usize,
    pub to: char,
    pub note: &'static str,
}

pub const HOTSPOTS: &[Hotspot] = &[
    Hotspot { gene: "KRAS", from: 'G', position: 12, to: 'D', note: "KRAS G12D: a very commonly reported change in several cancers; keeps the switch protein 'on'." },
    Hotspot { gene: "KRAS", from: 'G', position: 12, to: 'V', note: "KRAS G12V: another common hotspot at the same position." },
    Hotspot { gene: "KRAS", from: 'G', position: 13, to: 'D', note: "KRAS G13D: a hotspot next to G12." },
    Hotspot { gene: "TP53", from: 'R', position: 175, to: 'H', note: "TP53 R175H: a classic 'structural' hotspot in the tumour-suppressor protein." },
    Hotspot { gene: "TP53", from: 'R', position: 248, to: 'Q', note: "TP53 R248Q: a hotspot in the DNA-binding region." },
    Hotspot { gene: "TP53", from: 'R', position: 273, to: 'H', note: "TP53 R273H: a hotspot that disturbs DNA contact." },
];

/// Find a single-letter DNA change that makes the hotspot's amino-acid change.
/// Returns (0-based DNA position, new base).
pub fn dna_change(h: &Hotspot) -> Option<(usize, char)> {
    let g = gene(h.gene)?;
    let start = (h.position - 1) * 3;
    for pos in start..start + 3 {
        for b in *b"ACGT" {
            if let Effect::Missense { from, to, codon } =
                classify_substitution(g.cds.as_bytes(), pos, b)
            {
                if from == h.from && to == h.to && codon == h.position {
                    return Some((pos, b as char));
                }
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn every_hotspot_matches_the_protein_and_is_reachable() {
        for h in HOTSPOTS {
            let g = gene(h.gene).unwrap();
            assert_eq!(
                g.protein.chars().nth(h.position - 1),
                Some(h.from),
                "{} {}",
                h.gene,
                h.position
            );
            assert!(
                dna_change(h).is_some(),
                "{} {}{}{} needs more than one letter",
                h.gene,
                h.from,
                h.position,
                h.to
            );
        }
    }
}
