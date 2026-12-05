//! Virtual gel lab (CAPS, CBSE 12, A level, IB): restriction digests, PCR and a made-up DNA-profile case.
//! All profiles are fictional teaching data; never real people. No lab protocols.
use crate::rng::SplitMix64;
use serde::Serialize;

pub const ENZYMES: &[(&str, &str, usize)] = &[
    ("EcoRI", "GAATTC", 1),
    ("BamHI", "GGATCC", 1),
    ("HindIII", "AAGCTT", 1),
    ("SmaI", "CCCGGG", 3),
    ("NotI", "GCGGCCGC", 2),
    ("PstI", "CTGCAG", 5),
];

fn clean(s: &str) -> Result<Vec<u8>, String> {
    let v: Vec<u8> = s
        .bytes()
        .filter(|b| !b.is_ascii_whitespace())
        .map(|b| b.to_ascii_uppercase())
        .collect();
    if v.is_empty() || v.len() > 200_000 || !v.iter().all(|b| b"ACGT".contains(b)) {
        return Err("DNA must be 1 to 200000 letters of A, C, G, T".into());
    }
    Ok(v)
}

/// Cut positions for the chosen enzymes (cut happens after `offset` letters of the site).
pub fn cuts(seq: &str, enzymes: &[String]) -> Result<Vec<usize>, String> {
    let s = clean(seq)?;
    let mut pos = Vec::new();
    for e in enzymes {
        let (_, site, off) = ENZYMES
            .iter()
            .find(|(n, _, _)| n.eq_ignore_ascii_case(e))
            .ok_or(format!("unknown enzyme {e:?}"))?;
        let site = site.as_bytes();
        for i in 0..s.len().saturating_sub(site.len() - 1) {
            if &s[i..i + site.len()] == site {
                pos.push(i + off);
            }
        }
    }
    pos.sort_unstable();
    pos.dedup();
    Ok(pos)
}

/// Fragment lengths after cutting (linear DNA).
pub fn digest(seq: &str, enzymes: &[String]) -> Result<Vec<usize>, String> {
    let total = clean(seq)?.len();
    let c = cuts(seq, enzymes)?;
    let mut prev = 0;
    let mut out = Vec::new();
    for p in c.into_iter().chain(std::iter::once(total)) {
        if p > prev {
            out.push(p - prev);
        }
        prev = p;
    }
    out.sort_unstable_by(|a, b| b.cmp(a));
    Ok(out)
}

fn revcomp(s: &[u8]) -> Vec<u8> {
    s.iter()
        .rev()
        .map(|b| match b {
            b'A' => b'T',
            b'T' => b'A',
            b'C' => b'G',
            _ => b'C',
        })
        .collect()
}

#[derive(Debug, Clone, Serialize)]
pub struct PcrProduct {
    pub start: usize,
    pub end: usize,
    pub length: usize,
}

/// Where forward and reverse primers would bind and the product between them (exact matches only).
pub fn pcr(template: &str, forward: &str, reverse: &str) -> Result<Option<PcrProduct>, String> {
    let t = clean(template)?;
    let f = clean(forward)?;
    let r = revcomp(&clean(reverse)?);
    if f.len() < 10 || r.len() < 10 {
        return Err("primers should be at least 10 letters".into());
    }
    let find = |h: &[u8], n: &[u8]| {
        (0..h.len().saturating_sub(n.len() - 1)).find(|i| &h[*i..*i + n.len()] == n)
    };
    let a = find(&t, &f);
    let b = find(&t, &r);
    Ok(match (a, b) {
        (Some(a), Some(b)) if b + r.len() > a => Some(PcrProduct {
            start: a,
            end: b + r.len(),
            length: b + r.len() - a,
        }),
        _ => None,
    })
}

#[derive(Debug, Clone, Serialize)]
pub struct Band {
    pub length: usize,
    /// 0 at the wells (top) to 1 at the bottom; small pieces run further.
    pub position: f64,
}
#[derive(Debug, Clone, Serialize)]
pub struct Lane {
    pub label: String,
    pub bands: Vec<Band>,
}

pub fn lane(label: &str, lengths: &[usize]) -> Lane {
    let (hi, lo) = (10000f64.log10(), 100f64.log10());
    Lane {
        label: label.into(),
        bands: lengths
            .iter()
            .map(|l| Band {
                length: *l,
                position: ((hi - (*l as f64).max(1.0).log10()) / (hi - lo)).clamp(0.0, 1.0),
            })
            .collect(),
    }
}

/// A gel for short fragments: position is linear between `lo` and `hi` letters.
pub fn lane_linear(label: &str, lengths: &[usize], lo: f64, hi: f64) -> Lane {
    Lane {
        label: label.into(),
        bands: lengths
            .iter()
            .map(|l| Band {
                length: *l,
                position: ((hi - *l as f64) / (hi - lo)).clamp(0.0, 1.0),
            })
            .collect(),
    }
}

pub fn str_ladder() -> Lane {
    lane_linear("Ladder", &[200, 180, 160, 140, 120, 100], 90.0, 210.0)
}

pub fn ladder() -> Lane {
    lane(
        "Ladder",
        &[10000, 5000, 3000, 2000, 1500, 1000, 700, 500, 300, 200, 100],
    )
}

// ---------- fictional DNA profile case ----------
#[derive(Debug, Clone, Serialize)]
pub struct Profile {
    pub name: String,
    /// (locus name, repeat count of allele 1, allele 2)
    pub loci: Vec<(String, u32, u32)>,
}
#[derive(Debug, Clone, Serialize)]
pub struct Case {
    pub story: String,
    pub scene: Profile,
    pub suspects: Vec<Profile>,
    pub answer: usize,
    pub loci_names: Vec<String>,
}

/// A made-up case: a fictional sample from an invented story and five invented suspects.
pub fn case(seed: u64) -> Case {
    let mut rng = SplitMix64::new(seed);
    let loci_names: Vec<String> = [
        "Locus 1", "Locus 2", "Locus 3", "Locus 4", "Locus 5", "Locus 6",
    ]
    .iter()
    .map(|s| s.to_string())
    .collect();
    let names = [
        "Suspect A",
        "Suspect B",
        "Suspect C",
        "Suspect D",
        "Suspect E",
    ];
    let mut suspects: Vec<Profile> = names
        .iter()
        .map(|n| Profile {
            name: n.to_string(),
            loci: loci_names
                .iter()
                .map(|l| {
                    (
                        l.clone(),
                        5 + (rng.next_u64() % 14) as u32,
                        5 + (rng.next_u64() % 14) as u32,
                    )
                })
                .collect(),
        })
        .collect();
    // make one other suspect similar at the first loci so the match needs every locus
    let twin = suspects[0].loci.clone();
    suspects[1].loci[..3].clone_from_slice(&twin[..3]);
    let answer = (rng.next_u64() % 5) as usize;
    let scene = Profile {
        name: "Sample from the invented scene".into(),
        loci: suspects[answer].loci.clone(),
    };
    Case { story: "An invented story for practice: a sample was found at a made-up scene. Compare its repeat counts with each made-up suspect, locus by locus. Real DNA profiling uses many more loci and careful statistics; this is a teaching model.".into(), scene, suspects, answer, loci_names }
}

/// Amplicon length for a short tandem repeat with `repeats` units of 4 letters and 100 letters of flank.
pub fn str_length(repeats: u32) -> usize {
    100 + 4 * repeats as usize
}
