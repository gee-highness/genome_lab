//! Cross lab: Mendelian inheritance for teaching (EGCSE 6884 section 2.4).
//! Punnett squares, expected ratios, many simulated offspring and a chi-square check.
//! Covers dominant/recessive, codominance (ABO, sickle cell trait), sex (XX/XY) and X-linked traits.
use crate::rng::SplitMix64;
use crate::stats::chi2_p;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Linkage {
    Autosomal,
    XLinked,
}

/// A teaching trait: allele symbols, how genotypes look, where the gene sits.
#[derive(Debug, Clone, Serialize)]
pub struct Trait {
    pub id: &'static str,
    pub name: &'static str,
    pub linkage: Linkage,
    /// Allele symbols, most dominant first (e.g. ["T", "t"], ["IA", "IB", "Io"], ["XH", "Xh"]).
    pub alleles: &'static [&'static str],
    /// Phenotype for each unordered genotype, written with alleles joined by a space in `alleles`
    /// order (e.g. "T t"); X-linked males are a single allele plus "Y" (e.g. "Xh Y").
    pub phenotypes: &'static [(&'static str, &'static str)],
    pub note: &'static str,
    /// Syllabus reference (EGCSE Biology 6884).
    pub syllabus: &'static str,
}

pub const TRAITS: &[Trait] = &[
    Trait { id: "height", name: "Pea plant height", linkage: Linkage::Autosomal, alleles: &["T", "t"],
        phenotypes: &[("T T", "tall"), ("T t", "tall"), ("t t", "short")],
        note: "Mendel's classic: tall (T) is dominant over short (t).", syllabus: "2.4a-b" },
    Trait { id: "albinism", name: "Albinism (TYR gene)", linkage: Linkage::Autosomal, alleles: &["A", "a"],
        phenotypes: &[("A A", "normal pigment"), ("A a", "normal pigment (carrier)"), ("a a", "albinism")],
        note: "Albinism is recessive: two copies of the changed allele are needed. Carriers look the same as non-carriers.", syllabus: "2.4b, 2.5c" },
    Trait { id: "sickle", name: "Sickle cell (HBB gene)", linkage: Linkage::Autosomal, alleles: &["HbA", "HbS"],
        phenotypes: &[("HbA HbA", "normal haemoglobin"), ("HbA HbS", "sickle cell trait (carrier)"), ("HbS HbS", "sickle cell anaemia")],
        note: "One letter change in HBB makes HbS. Carriers (sickle cell trait) are usually healthy and have some protection against malaria, which is why the allele is common where malaria is.", syllabus: "2.4b, 2.5g" },
    Trait { id: "abo", name: "ABO blood groups", linkage: Linkage::Autosomal, alleles: &["IA", "IB", "Io"],
        phenotypes: &[("IA IA", "group A"), ("IA IB", "group AB"), ("IA Io", "group A"), ("IB IB", "group B"), ("IB Io", "group B"), ("Io Io", "group O")],
        note: "IA and IB are codominant (both show in AB); both are dominant over Io.", syllabus: "2.4d" },
    Trait { id: "sex", name: "Sex in humans", linkage: Linkage::XLinked, alleles: &["X"],
        phenotypes: &[("X X", "female"), ("X Y", "male")],
        note: "Mothers always give an X; fathers give X or Y, so about half the children are boys.", syllabus: "2.4c" },
    Trait { id: "colourblind", name: "Red-green colour blindness", linkage: Linkage::XLinked, alleles: &["XB", "Xb"],
        phenotypes: &[("XB XB", "female, normal vision"), ("XB Xb", "female, normal vision (carrier)"), ("Xb Xb", "female, colour blind"), ("XB Y", "male, normal vision"), ("Xb Y", "male, colour blind")],
        note: "The gene is on the X chromosome. Boys have one X, so one changed allele is enough: it is more common in males.", syllabus: "2.4e-g" },
    Trait { id: "haemophilia", name: "Haemophilia A (F8 gene)", linkage: Linkage::XLinked, alleles: &["XH", "Xh"],
        phenotypes: &[("XH XH", "female, normal clotting"), ("XH Xh", "female, normal clotting (carrier)"), ("Xh Xh", "female, haemophilia"), ("XH Y", "male, normal clotting"), ("Xh Y", "male, haemophilia")],
        note: "Sex-linked like colour blindness: carrier mothers can pass it to sons.", syllabus: "2.4e-g" },
];

pub fn trait_by_id(id: &str) -> Option<&'static Trait> {
    TRAITS.iter().find(|t| t.id == id)
}

#[derive(Debug, Clone, Serialize)]
pub struct Cell {
    pub genotype: String,
    pub phenotype: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct Outcome {
    pub phenotype: String,
    pub expected_fraction: f64,
    pub observed: u32,
}

#[derive(Debug, Clone, Serialize)]
pub struct CrossResult {
    pub trait_id: &'static str,
    pub mother_gametes: Vec<String>,
    pub father_gametes: Vec<String>,
    /// grid[i][j] = mother gamete i x father gamete j
    pub grid: Vec<Vec<Cell>>,
    pub genotype_ratio: Vec<(String, u32)>,
    pub outcomes: Vec<Outcome>,
    pub offspring: u32,
    pub chi_square: f64,
    pub df: u32,
    pub p_value: f64,
}

#[derive(Debug, Clone, PartialEq)]
pub enum CrossError {
    UnknownTrait(String),
    BadGenotype(String),
}

impl std::fmt::Display for CrossError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            CrossError::UnknownTrait(t) => write!(f, "unknown trait {t:?}"),
            CrossError::BadGenotype(g) => {
                write!(f, "{g:?} is not a valid genotype for this parent")
            }
        }
    }
}

fn rank(t: &Trait, a: &str) -> Option<usize> {
    t.alleles.iter().position(|x| *x == a)
}

/// Write a genotype in standard order (dominant first; X-linked male = allele + Y).
fn normalise(t: &Trait, mut a: Vec<&str>) -> Option<String> {
    a.sort_by_key(|x| {
        if *x == "Y" {
            usize::MAX
        } else {
            rank(t, x).unwrap_or(usize::MAX - 1)
        }
    });
    if a.iter().any(|x| *x != "Y" && rank(t, x).is_none()) {
        return None;
    }
    Some(a.join(" "))
}

fn phenotype(t: &Trait, g: &str) -> Option<String> {
    t.phenotypes
        .iter()
        .find(|(k, _)| *k == g)
        .map(|(_, v)| v.to_string())
}

/// Parse a parent genotype like "T t", "IA Io", "XH Xh" or "Xh Y". `male` decides X-linked format.
fn parse(t: &Trait, g: &str, male: bool) -> Result<Vec<String>, CrossError> {
    let bad = || CrossError::BadGenotype(g.to_string());
    let parts: Vec<&str> = g.split_whitespace().collect();
    if parts.len() != 2 {
        return Err(bad());
    }
    let has_y = parts.contains(&"Y");
    if t.linkage == Linkage::XLinked
        && (male != has_y || parts.iter().filter(|p| **p == "Y").count() > 1)
    {
        return Err(bad());
    }
    if t.linkage == Linkage::Autosomal && has_y {
        return Err(bad());
    }
    let n = normalise(t, parts.clone()).ok_or_else(bad)?;
    phenotype(t, &n).ok_or_else(bad)?;
    Ok(parts.iter().map(|s| s.to_string()).collect())
}

/// Cross two parents. `offspring` virtual children are drawn at random (seeded) to compare with
/// the expected ratio, like counting real offspring.
pub fn cross(
    trait_id: &str,
    mother: &str,
    father: &str,
    offspring: u32,
    seed: u64,
) -> Result<CrossResult, CrossError> {
    let t = trait_by_id(trait_id).ok_or_else(|| CrossError::UnknownTrait(trait_id.into()))?;
    let male_needed = t.linkage == Linkage::XLinked;
    let m = parse(t, mother, false)?;
    let f = parse(t, father, male_needed)?;
    let mut grid = Vec::new();
    let mut geno: BTreeMap<String, u32> = BTreeMap::new();
    let mut pheno: BTreeMap<String, u32> = BTreeMap::new();
    for a in &m {
        let mut row = Vec::new();
        for b in &f {
            let g = normalise(t, vec![a, b]).expect("valid alleles");
            let p = phenotype(t, &g).unwrap_or_else(|| "?".into());
            *geno.entry(g.clone()).or_default() += 1;
            *pheno.entry(p.clone()).or_default() += 1;
            row.push(Cell {
                genotype: g,
                phenotype: p,
            });
        }
        grid.push(row);
    }
    let n = offspring.clamp(1, 100_000);
    let mut rng = SplitMix64::new(seed);
    let mut seen: BTreeMap<String, u32> = BTreeMap::new();
    for _ in 0..n {
        let i = (rng.next_u64() % 2) as usize;
        let j = (rng.next_u64() % 2) as usize;
        *seen.entry(grid[i][j].phenotype.clone()).or_default() += 1;
    }
    let outcomes: Vec<Outcome> = pheno
        .iter()
        .map(|(p, c)| Outcome {
            phenotype: p.clone(),
            expected_fraction: *c as f64 / 4.0,
            observed: *seen.get(p).unwrap_or(&0),
        })
        .collect();
    let chi: f64 = outcomes
        .iter()
        .map(|o| {
            let e = o.expected_fraction * n as f64;
            (o.observed as f64 - e).powi(2) / e
        })
        .sum();
    let df = outcomes.len().saturating_sub(1) as u32;
    Ok(CrossResult {
        trait_id: t.id,
        mother_gametes: m,
        father_gametes: f,
        grid,
        genotype_ratio: geno.into_iter().collect(),
        outcomes,
        offspring: n,
        chi_square: chi,
        df,
        p_value: if df == 0 { 1.0 } else { chi2_p(chi, df as f64) },
    })
}
