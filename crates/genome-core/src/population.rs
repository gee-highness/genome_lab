//! Populations with many genes. Individual-based, haploid, two areas (demes) linked by migration.
//! Each generation: parents are chosen in proportion to fitness within their area, offspring
//! inherit a mix of both parents' genes (recombination between neighbouring loci), then
//! mutation, then migration. Deterministic for a seed. A teaching model (RoughEstimate).
use crate::rng::SplitMix64;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
pub struct PopulationParams {
    /// Individuals in each area.
    pub size_per_area: u32,
    /// Number of areas (1 or 2).
    pub areas: u32,
    /// Number of genes (loci) tracked, 1 to 20.
    pub loci: u32,
    /// Starting frequency of the variant at each locus (same for all).
    pub initial_freq: f64,
    /// Advantage of the variant at each locus, per area: `selection[area][locus]`.
    /// Fitness is the product of (1 + s) over carried variants.
    pub selection: Vec<Vec<f64>>,
    /// Chance between neighbouring loci that the offspring switches parent (0 = fully linked, 0.5 = independent).
    pub recombination: f64,
    /// Chance per locus per generation that the letter flips.
    pub mutation: f64,
    /// Share of each area that moves to the other area each generation.
    pub migration: f64,
    pub generations: u32,
    pub seed: u64,
}

impl Default for PopulationParams {
    fn default() -> Self {
        Self {
            size_per_area: 200,
            areas: 2,
            loci: 3,
            initial_freq: 0.1,
            selection: vec![vec![0.05, 0.0, -0.02], vec![-0.05, 0.0, -0.02]],
            recombination: 0.5,
            mutation: 0.0,
            migration: 0.01,
            generations: 200,
            seed: 1,
        }
    }
}

#[derive(Clone, Debug, Serialize, PartialEq)]
pub struct PopulationRun {
    /// `freq[generation][area][locus]`
    pub freq: Vec<Vec<Vec<f64>>>,
    /// Mean fitness per generation per area.
    pub mean_fitness: Vec<Vec<f64>>,
    /// Linkage disequilibrium D between loci 0 and 1 (all areas pooled), per generation.
    pub linkage_d: Vec<f64>,
    /// Average gene diversity (2pq, mean over loci, pooled), per generation.
    pub diversity: Vec<f64>,
}

impl PopulationParams {
    pub fn validate(&self) -> Result<(), String> {
        let unit = |x: f64| (0.0..=1.0).contains(&x);
        if !(2..=20_000).contains(&self.size_per_area) {
            return Err("individuals per area must be 2 to 20,000".into());
        }
        if !(1..=2).contains(&self.areas) {
            return Err("areas must be 1 or 2".into());
        }
        if !(1..=20).contains(&self.loci) {
            return Err("genes must be 1 to 20".into());
        }
        if self.generations > 5_000 {
            return Err("at most 5,000 generations".into());
        }
        if (self.size_per_area as u64)
            * (self.loci as u64)
            * (self.generations as u64)
            * (self.areas as u64)
            > 400_000_000
        {
            return Err("too large: lower individuals, genes or generations".into());
        }
        if !unit(self.initial_freq)
            || !unit(self.mutation)
            || !unit(self.migration)
            || !(0.0..=0.5).contains(&self.recombination)
        {
            return Err(
                "frequencies and rates must be between 0 and 1 (recombination up to 0.5)".into(),
            );
        }
        if self.selection.len() != self.areas as usize
            || self.selection.iter().any(|v| {
                v.len() != self.loci as usize || v.iter().any(|s| !(*s > -1.0 && s.is_finite()))
            })
        {
            return Err("selection needs one value above -1 per gene per area".into());
        }
        Ok(())
    }
}

fn fitness(g: &[bool], s: &[f64]) -> f64 {
    g.iter()
        .zip(s)
        .fold(1.0, |w, (&a, &si)| if a { w * (1.0 + si) } else { w })
}

/// Pick an index with probability proportional to weights (cumulative + binary search).
fn pick(cum: &[f64], rng: &mut SplitMix64) -> usize {
    let x = rng.next_f64() * cum[cum.len() - 1];
    cum.partition_point(|&c| c <= x).min(cum.len() - 1)
}

pub fn run(p: &PopulationParams) -> Result<PopulationRun, String> {
    p.validate()?;
    let (n, l, a) = (p.size_per_area as usize, p.loci as usize, p.areas as usize);
    let mut rng = SplitMix64::new(p.seed);
    let mut pop: Vec<Vec<Vec<bool>>> = (0..a)
        .map(|_| {
            (0..n)
                .map(|_| (0..l).map(|_| rng.next_f64() < p.initial_freq).collect())
                .collect()
        })
        .collect();
    let mut out = PopulationRun {
        freq: vec![],
        mean_fitness: vec![],
        linkage_d: vec![],
        diversity: vec![],
    };
    let record = |pop: &Vec<Vec<Vec<bool>>>, out: &mut PopulationRun| {
        let mut f = vec![vec![0.0; l]; a];
        let mut mf = vec![0.0; a];
        for (k, area) in pop.iter().enumerate() {
            for g in area {
                for (j, &x) in g.iter().enumerate() {
                    if x {
                        f[k][j] += 1.0;
                    }
                }
                mf[k] += fitness(g, &p.selection[k]);
            }
            f[k].iter_mut().for_each(|v| *v /= n as f64);
            mf[k] /= n as f64;
        }
        let total = (n * a) as f64;
        let pooled: Vec<f64> = (0..l)
            .map(|j| (0..a).map(|k| f[k][j]).sum::<f64>() / a as f64)
            .collect();
        let d = if l >= 2 {
            let p11 = pop.iter().flatten().filter(|g| g[0] && g[1]).count() as f64 / total;
            p11 - pooled[0] * pooled[1]
        } else {
            0.0
        };
        out.diversity
            .push(pooled.iter().map(|q| 2.0 * q * (1.0 - q)).sum::<f64>() / l as f64);
        out.linkage_d.push(d);
        out.freq.push(f);
        out.mean_fitness.push(mf);
    };
    record(&pop, &mut out);
    for _ in 0..p.generations {
        let mut next = Vec::with_capacity(a);
        for (k, area) in pop.iter().enumerate() {
            let mut cum = Vec::with_capacity(n);
            let mut acc = 0.0;
            for g in area {
                acc += fitness(g, &p.selection[k]);
                cum.push(acc);
            }
            let mut kids = Vec::with_capacity(n);
            for _ in 0..n {
                let (m, f) = (&area[pick(&cum, &mut rng)], &area[pick(&cum, &mut rng)]);
                let mut from_m = rng.next_f64() < 0.5;
                let mut child = Vec::with_capacity(l);
                for j in 0..l {
                    if j > 0 && rng.next_f64() < p.recombination {
                        from_m = !from_m;
                    }
                    let mut x = if from_m { m[j] } else { f[j] };
                    if p.mutation > 0.0 && rng.next_f64() < p.mutation {
                        x = !x;
                    }
                    child.push(x);
                }
                kids.push(child);
            }
            next.push(kids);
        }
        if a == 2 && p.migration > 0.0 {
            for i in 0..n {
                if rng.next_f64() < p.migration {
                    let tmp = next[0][i].clone();
                    next[0][i] = next[1][i].clone();
                    next[1][i] = tmp;
                }
            }
        }
        pop = next;
        record(&pop, &mut out);
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn base() -> PopulationParams {
        PopulationParams {
            size_per_area: 300,
            areas: 1,
            loci: 2,
            initial_freq: 0.2,
            selection: vec![vec![0.0, 0.0]],
            recombination: 0.5,
            mutation: 0.0,
            migration: 0.0,
            generations: 150,
            seed: 3,
        }
    }

    #[test]
    fn reproducible_and_validated() {
        assert_eq!(run(&base()).unwrap(), run(&base()).unwrap());
        assert!(run(&PopulationParams { loci: 0, ..base() }).is_err());
        assert!(run(&PopulationParams {
            selection: vec![vec![0.1]],
            ..base()
        })
        .is_err());
        assert!(run(&PopulationParams {
            recombination: 0.9,
            ..base()
        })
        .is_err());
    }

    #[test]
    fn selection_raises_the_favoured_variant() {
        let r = run(&PopulationParams {
            selection: vec![vec![0.2, 0.0]],
            ..base()
        })
        .unwrap();
        let last = r.freq.last().unwrap();
        assert!(
            last[0][0] > 0.9,
            "favoured variant should spread: {}",
            last[0][0]
        );
        assert!(r.mean_fitness.last().unwrap()[0] > r.mean_fitness[0][0]);
    }

    #[test]
    fn different_environments_keep_areas_different() {
        let p = PopulationParams {
            areas: 2,
            loci: 1,
            selection: vec![vec![0.15], vec![-0.15]],
            migration: 0.01,
            initial_freq: 0.5,
            ..base()
        };
        let last = run(&p).unwrap().freq.last().unwrap().clone();
        assert!(last[0][0] > 0.7 && last[1][0] < 0.3, "{last:?}");
    }

    #[test]
    fn heavy_migration_makes_areas_alike() {
        let p = PopulationParams {
            areas: 2,
            loci: 1,
            selection: vec![vec![0.0], vec![0.0]],
            migration: 0.5,
            initial_freq: 0.5,
            generations: 50,
            ..base()
        };
        let last = run(&p).unwrap().freq.last().unwrap().clone();
        assert!((last[0][0] - last[1][0]).abs() < 0.15, "{last:?}");
    }

    #[test]
    fn drift_loses_diversity_in_small_populations() {
        let r = run(&PopulationParams {
            size_per_area: 20,
            initial_freq: 0.5,
            generations: 300,
            ..base()
        })
        .unwrap();
        assert!(r.diversity.last().unwrap() < &r.diversity[0]);
    }
}
