//! Meiosis simulator (EGCSE 2.3, IGCSE 17, IB D3, AP, CAPS): independent assortment, crossing over and
//! non-disjunction (for example Down's syndrome). A teaching model with rates you choose.
use crate::rng::SplitMix64;
use crate::sample::poisson;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct MeiosisParams {
    /// Chromosome pairs in the cell (1 to 23; humans have 23).
    pub pairs: u32,
    /// Mean crossovers per pair per meiosis (0 to 3).
    pub crossovers_per_pair: f64,
    /// Chance, per pair per meiosis, that the pair fails to separate (0 to 1).
    pub nondisjunction: f64,
    /// Number of cells entering meiosis (each makes 4 gametes), 1 to 500.
    pub cells: u32,
    pub seed: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct Gamete {
    pub chromosomes: u32,
    /// Copies of each pair's chromosome in this gamete (normally 1).
    pub copies: Vec<u8>,
    /// For each pair: "M" (from mother's copy), "P" (father's), "mix" (crossed over) or "-" (none).
    pub origin: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct MeiosisResult {
    pub gametes_total: u32,
    pub normal: u32,
    pub extra_chromosome: u32,
    pub missing_chromosome: u32,
    /// chromosome count -> number of gametes
    pub count_histogram: Vec<(u32, u32)>,
    pub crossovers_total: u32,
    pub possible_combinations: String,
    pub distinct_combinations_seen: u32,
    pub sample: Vec<Gamete>,
    pub note: String,
}

pub fn run(p: &MeiosisParams) -> Result<MeiosisResult, String> {
    if !(1..=23).contains(&p.pairs) {
        return Err("pairs must be 1 to 23".into());
    }
    if !(0.0..=3.0).contains(&p.crossovers_per_pair) {
        return Err("crossovers per pair must be 0 to 3".into());
    }
    if !(0.0..=1.0).contains(&p.nondisjunction) {
        return Err("non-disjunction chance must be 0 to 1".into());
    }
    if !(1..=500).contains(&p.cells) {
        return Err("cells must be 1 to 500".into());
    }
    let n = p.pairs as usize;
    let mut rng = SplitMix64::new(p.seed);
    let mut gametes: Vec<Gamete> = Vec::new();
    let mut crossovers_total = 0u32;
    for _ in 0..p.cells {
        // per pair: four gametes' contents as (copies, origin)
        let mut per_pair: Vec<[(u8, char); 4]> = Vec::with_capacity(n);
        for _ in 0..n {
            let k = poisson(&mut rng, p.crossovers_per_pair);
            crossovers_total += k;
            // chromatids: m1 m2 (mother), p1 p2 (father); crossovers swap pieces of one m and one p.
            let mut mosaic = [false; 4];
            for _ in 0..k {
                let a = (rng.next_u64() % 2) as usize;
                let b = 2 + (rng.next_u64() % 2) as usize;
                mosaic[a] = true;
                mosaic[b] = true;
            }
            let label = |i: usize| {
                if mosaic[i] {
                    'x'
                } else if i < 2 {
                    'M'
                } else {
                    'P'
                }
            };
            let mut order = [0usize, 1, 2, 3];
            // shuffle which chromatid goes to which gamete, with the rule that meiosis I separates homologues
            // (gametes 0,1 get one chromosome of the first daughter cell; 2,3 of the second)
            let flip_i = rng.next_u64().is_multiple_of(2);
            let flip_a = rng.next_u64().is_multiple_of(2);
            let flip_b = rng.next_u64().is_multiple_of(2);
            if flip_i {
                order = [2, 3, 0, 1];
            }
            if flip_a {
                order.swap(0, 1);
            }
            if flip_b {
                order.swap(2, 3);
            }
            let mut cell: [(u8, char); 4] = [
                (1, label(order[0])),
                (1, label(order[1])),
                (1, label(order[2])),
                (1, label(order[3])),
            ];
            if rng.next_f64() < p.nondisjunction {
                if rng.next_u64().is_multiple_of(2) {
                    // meiosis I error: both homologues go to one daughter cell
                    cell = [(2, 'x'), (2, 'x'), (0, '-'), (0, '-')];
                } else {
                    // meiosis II error: sister chromatids stay together in one gamete of one daughter cell
                    let (a, b) = if rng.next_u64().is_multiple_of(2) {
                        (0, 1)
                    } else {
                        (2, 3)
                    };
                    cell[a] = (2, label(order[a]));
                    cell[b] = (0, '-');
                }
            }
            per_pair.push(cell);
        }
        for g in 0..4 {
            let copies: Vec<u8> = per_pair.iter().map(|c| c[g].0).collect();
            let origin: String = per_pair
                .iter()
                .map(|c| c[g].1)
                .map(|ch| if ch == 'x' { 'X' } else { ch })
                .collect();
            gametes.push(Gamete {
                chromosomes: copies.iter().map(|c| *c as u32).sum(),
                copies,
                origin,
            });
        }
    }
    let total = gametes.len() as u32;
    let normal = gametes
        .iter()
        .filter(|g| g.chromosomes == p.pairs && g.copies.iter().all(|c| *c == 1))
        .count() as u32;
    let extra = gametes
        .iter()
        .filter(|g| g.copies.iter().any(|c| *c > 1))
        .count() as u32;
    let missing = gametes.iter().filter(|g| g.copies.contains(&0)).count() as u32;
    let mut hist: std::collections::BTreeMap<u32, u32> = std::collections::BTreeMap::new();
    for g in &gametes {
        *hist.entry(g.chromosomes).or_default() += 1;
    }
    let mut seen = std::collections::BTreeSet::new();
    for g in gametes.iter().filter(|g| g.copies.iter().all(|c| *c == 1)) {
        seen.insert(g.origin.replace('X', "x"));
    }
    let combos = if p.pairs <= 40 {
        format!("{}", 1u64 << p.pairs)
    } else {
        "very many".into()
    };
    let note = if p.pairs == 23 {
        "Humans have 23 pairs, so each person can make 2^23 = 8,388,608 different gametes by independent assortment alone, before crossing over. A gamete with 24 chromosomes (two copies of chromosome 21) that meets a normal gamete gives trisomy 21 (Down's syndrome).".to_string()
    } else {
        format!("With {} pairs, independent assortment alone can make 2^{} = {} different gametes, before crossing over.", p.pairs, p.pairs, combos)
    };
    Ok(MeiosisResult {
        gametes_total: total,
        normal,
        extra_chromosome: extra,
        missing_chromosome: missing,
        count_histogram: hist.into_iter().collect(),
        crossovers_total,
        possible_combinations: combos,
        distinct_combinations_seen: seen.len() as u32,
        sample: gametes.into_iter().take(12).collect(),
        note,
    })
}

/// What happens when an abnormal gamete joins a normal one (teaching table).
pub fn aneuploidy_table() -> Vec<(&'static str, &'static str, &'static str)> {
    vec![
        (
            "Extra chromosome 21",
            "47 chromosomes (trisomy 21)",
            "Down's syndrome",
        ),
        (
            "Missing chromosome 21",
            "45 chromosomes (monosomy 21)",
            "Does not usually survive to birth",
        ),
        (
            "Extra X from the mother (XX egg + Y sperm)",
            "47, XXY",
            "Klinefelter syndrome",
        ),
        (
            "Missing sex chromosome (egg with no X + X sperm)",
            "45, X",
            "Turner syndrome",
        ),
        (
            "Extra X (XX egg + X sperm)",
            "47, XXX",
            "Triple X syndrome (often mild or no signs)",
        ),
        (
            "Extra Y (YY sperm + X egg)",
            "47, XYY",
            "Often no obvious signs",
        ),
    ]
}
