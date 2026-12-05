//! Dihybrid crosses with linkage and epistasis (A level, IB, AP, CAPS grade 12).
//! Two genes: A/a and B/b. Recombination 0.5 means the genes assort independently (9:3:3:1).
use crate::rng::SplitMix64;
use crate::stats::chi2_p;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum Epistasis {
    None,
    /// aa hides gene B (9:3:4)
    RecessiveEpistasis,
    /// A_ hides gene B (12:3:1)
    DominantEpistasis,
    /// aa or bb gives the same result (9:7)
    DuplicateRecessive,
    /// A_ or B_ gives the same result (15:1)
    DuplicateDominant,
}

#[derive(Debug, Clone, Deserialize)]
pub struct DihybridParams {
    /// Four letters: gene 1 then gene 2, for example "AaBb", "AABb", "aabb".
    pub mother: String,
    pub father: String,
    /// For a double heterozygote: false = A and B on the same chromosome (coupling), true = A with b (repulsion).
    #[serde(default)]
    pub mother_repulsion: bool,
    #[serde(default)]
    pub father_repulsion: bool,
    /// Chance that a gamete is recombinant (0 to 0.5). 0.5 = genes on different chromosomes.
    pub recombination: f64,
    pub epistasis: Epistasis,
    pub offspring: u32,
    pub seed: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct Gamete {
    pub alleles: String,
    pub frequency: f64,
    pub recombinant: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct Outcome {
    pub phenotype: String,
    pub probability: f64,
    pub expected: f64,
    pub observed: u32,
}

#[derive(Debug, Clone, Serialize)]
pub struct DihybridResult {
    pub mother_gametes: Vec<Gamete>,
    pub father_gametes: Vec<Gamete>,
    /// genotype of each (mother gamete, father gamete) cell
    pub grid: Vec<Vec<String>>,
    pub outcomes: Vec<Outcome>,
    /// ratio of the expected probabilities scaled so the smallest class is 1 (when they are neat)
    pub ratio: String,
    pub chi_square: f64,
    pub df: u32,
    pub p_value: f64,
    pub map_distance_cm: f64,
}

fn genes(g: &str) -> Result<([char; 2], [char; 2]), String> {
    let c: Vec<char> = g.chars().collect();
    let ok = c.len() == 4
        && c[0].eq_ignore_ascii_case(&'A')
        && c[1].eq_ignore_ascii_case(&'A')
        && c[2].eq_ignore_ascii_case(&'B')
        && c[3].eq_ignore_ascii_case(&'B');
    if !ok {
        return Err(format!(
            "{g:?}: write the genotype as four letters like AaBb"
        ));
    }
    Ok(([c[0], c[1]], [c[2], c[3]]))
}

fn gametes(g: &str, repulsion: bool, r: f64) -> Result<Vec<Gamete>, String> {
    let (a, mut b) = genes(g)?;
    if repulsion && a[0] != a[1] && b[0] != b[1] {
        b.swap(0, 1);
    }
    // chromosome 1 carries a[0], b[0]; chromosome 2 carries a[1], b[1]
    let raw = [
        (format!("{}{}", a[0], b[0]), (1.0 - r) / 2.0, false),
        (format!("{}{}", a[1], b[1]), (1.0 - r) / 2.0, false),
        (format!("{}{}", a[0], b[1]), r / 2.0, true),
        (format!("{}{}", a[1], b[0]), r / 2.0, true),
    ];
    let mut m: BTreeMap<String, (f64, bool)> = BTreeMap::new();
    for (s, f, rec) in raw {
        let e = m.entry(s).or_insert((0.0, rec));
        e.0 += f;
        e.1 = e.1 && rec;
    }
    Ok(m.into_iter()
        .filter(|(_, (f, _))| *f > 0.0)
        .map(|(alleles, (frequency, recombinant))| Gamete {
            alleles,
            frequency,
            recombinant,
        })
        .collect())
}

fn genotype(m: &str, f: &str) -> String {
    let sort = |x: char, y: char| {
        if x.is_ascii_uppercase() || !y.is_ascii_uppercase() {
            (x, y)
        } else {
            (y, x)
        }
    };
    let (a1, a2) = sort(m.chars().next().unwrap(), f.chars().next().unwrap());
    let (b1, b2) = sort(m.chars().nth(1).unwrap(), f.chars().nth(1).unwrap());
    format!("{a1}{a2}{b1}{b2}")
}

fn phenotype(g: &str, e: Epistasis) -> &'static str {
    let c: Vec<char> = g.chars().collect();
    let a = c[0].is_ascii_uppercase();
    let b = c[2].is_ascii_uppercase();
    match e {
        Epistasis::None => match (a, b) {
            (true, true) => "A_ B_ (both dominant)",
            (true, false) => "A_ bb (A dominant, b recessive)",
            (false, true) => "aa B_ (a recessive, B dominant)",
            (false, false) => "aa bb (both recessive)",
        },
        Epistasis::RecessiveEpistasis => match (a, b) {
            (true, true) => "A_ B_",
            (true, false) => "A_ bb",
            _ => "aa (gene B hidden)",
        },
        Epistasis::DominantEpistasis => match (a, b) {
            (true, _) => "A_ (gene B hidden)",
            (false, true) => "aa B_",
            (false, false) => "aa bb",
        },
        Epistasis::DuplicateRecessive => {
            if a && b {
                "A_ B_ (both genes work)"
            } else {
                "aa or bb (a gene is missing)"
            }
        }
        Epistasis::DuplicateDominant => {
            if a || b {
                "A_ or B_ (at least one dominant)"
            } else {
                "aa bb"
            }
        }
    }
}

pub fn cross(p: &DihybridParams) -> Result<DihybridResult, String> {
    if !(0.0..=0.5).contains(&p.recombination) {
        return Err("recombination must be between 0 and 0.5".into());
    }
    if !(1..=100_000).contains(&p.offspring) {
        return Err("offspring must be 1 to 100000".into());
    }
    let mg = gametes(&p.mother, p.mother_repulsion, p.recombination)?;
    let fg = gametes(&p.father, p.father_repulsion, p.recombination)?;
    let grid: Vec<Vec<String>> = mg
        .iter()
        .map(|m| {
            fg.iter()
                .map(|f| genotype(&m.alleles, &f.alleles))
                .collect()
        })
        .collect();
    let mut prob: BTreeMap<&'static str, f64> = BTreeMap::new();
    let mut cells = Vec::new();
    for (i, m) in mg.iter().enumerate() {
        for (j, f) in fg.iter().enumerate() {
            let w = m.frequency * f.frequency;
            let ph = phenotype(&grid[i][j], p.epistasis);
            *prob.entry(ph).or_default() += w;
            cells.push((w, ph));
        }
    }
    let n = p.offspring;
    let mut rng = SplitMix64::new(p.seed);
    let mut seen: BTreeMap<&'static str, u32> = BTreeMap::new();
    for _ in 0..n {
        let mut x = rng.next_f64();
        let mut pick = cells[cells.len() - 1].1;
        for (w, ph) in &cells {
            if x < *w {
                pick = ph;
                break;
            }
            x -= w;
        }
        *seen.entry(pick).or_default() += 1;
    }
    let outcomes: Vec<Outcome> = prob
        .iter()
        .map(|(ph, pr)| Outcome {
            phenotype: ph.to_string(),
            probability: *pr,
            expected: pr * n as f64,
            observed: *seen.get(ph).unwrap_or(&0),
        })
        .collect();
    let chi: f64 = outcomes
        .iter()
        .map(|o| (o.observed as f64 - o.expected).powi(2) / o.expected)
        .sum();
    let df = outcomes.len().saturating_sub(1) as u32;
    let min = outcomes
        .iter()
        .map(|o| o.probability)
        .fold(f64::MAX, f64::min);
    let ratio = outcomes
        .iter()
        .map(|o| {
            let r = o.probability / min;
            if (r - r.round()).abs() < 0.05 {
                format!("{}", r.round() as i64)
            } else {
                format!("{r:.1}")
            }
        })
        .collect::<Vec<_>>()
        .join(" : ");
    Ok(DihybridResult {
        mother_gametes: mg,
        father_gametes: fg,
        grid,
        outcomes,
        ratio,
        chi_square: chi,
        df,
        p_value: if df == 0 { 1.0 } else { chi2_p(chi, df as f64) },
        map_distance_cm: p.recombination * 100.0,
    })
}
