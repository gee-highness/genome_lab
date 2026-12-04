/// Standard genetic code. Index = 16*b1 + 4*b2 + b3 with T=0, C=1, A=2, G=3.
const TABLE: &[u8; 64] = b"FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";

fn idx(b: u8) -> Option<usize> {
    match b {
        b'T' => Some(0),
        b'C' => Some(1),
        b'A' => Some(2),
        b'G' => Some(3),
        _ => None,
    }
}

/// Amino acid (one letter, `*` = stop) for a codon, or None if the codon is invalid.
fn amino(codon: &[u8]) -> Option<u8> {
    if codon.len() != 3 {
        return None;
    }
    Some(TABLE[16 * idx(codon[0])? + 4 * idx(codon[1])? + idx(codon[2])?])
}

/// Translate a coding sequence in frame 0. Stops at the first stop codon (not included).
pub fn translate(cds: &[u8]) -> String {
    let mut out = String::new();
    let (codons, _) = cds.as_chunks::<3>();
    for c in codons {
        match amino(c) {
            Some(b'*') | None => break,
            Some(a) => out.push(a as char),
        }
    }
    out
}

/// What a single-letter change does to the protein.
#[derive(Debug, PartialEq, Eq)]
pub enum Effect {
    Synonymous,
    Missense {
        from: char,
        to: char,
        codon: usize,
    },
    Nonsense {
        codon: usize,
    },
    StopLoss {
        codon: usize,
    },
    /// Position or base invalid for this coding sequence.
    Invalid,
}

/// Classify replacing `cds[pos]` with `new`. `cds` must start at the first base of a codon.
/// `codon` in the result is the 1-based codon number counted from the first codon of `cds`.
pub fn classify_substitution(cds: &[u8], pos: usize, new: u8) -> Effect {
    if pos >= cds.len() || idx(new).is_none() {
        return Effect::Invalid;
    }
    let start = pos / 3 * 3;
    let Some(old_codon) = cds.get(start..start + 3) else {
        return Effect::Invalid;
    };
    let mut new_codon = old_codon.to_vec();
    new_codon[pos - start] = new;
    let (Some(a), Some(b)) = (amino(old_codon), amino(&new_codon)) else {
        return Effect::Invalid;
    };
    let codon = start / 3 + 1;
    match (a, b) {
        (x, y) if x == y => Effect::Synonymous,
        (_, b'*') => Effect::Nonsense { codon },
        (b'*', _) => Effect::StopLoss { codon },
        (x, y) => Effect::Missense {
            from: x as char,
            to: y as char,
            codon,
        },
    }
}
