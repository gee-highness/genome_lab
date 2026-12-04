//! Population genetics: a Wright-Fisher population (fixed size, random sampling each generation)
//! tracking one gene variant. Shows selection, drift and mutation. Deterministic for a seed.

use crate::rng::SplitMix64;

#[derive(Clone, Debug, PartialEq)]
pub struct EvolutionParams {
    /// Number of individuals (haploid).
    pub pop_size: u32,
    /// Starting share of the population carrying the variant, 0 to 1.
    pub initial_freq: f64,
    /// Advantage of the variant: 0.1 means 10% more offspring; negative means a disadvantage.
    pub selection: f64,
    /// Chance per generation that a non-carrier mutates into a carrier.
    pub mutation_gain: f64,
    /// Chance per generation that a carrier mutates back.
    pub mutation_loss: f64,
}

impl Default for EvolutionParams {
    fn default() -> Self {
        Self {
            pop_size: 100,
            initial_freq: 0.1,
            selection: 0.0,
            mutation_gain: 0.0,
            mutation_loss: 0.0,
        }
    }
}

impl EvolutionParams {
    pub fn validate(&self) -> Result<(), String> {
        let unit = |x: f64| (0.0..=1.0).contains(&x);
        if self.pop_size == 0 {
            return Err("population size must be at least 1".into());
        }
        if !unit(self.initial_freq) || !unit(self.mutation_gain) || !unit(self.mutation_loss) {
            return Err("frequencies and mutation rates must be between 0 and 1".into());
        }
        if !(self.selection > -1.0 && self.selection.is_finite()) {
            return Err("selection must be greater than -1".into());
        }
        Ok(())
    }
}

/// Variant frequency at generation 0, 1, 2 ... Stops early once the variant is fixed or lost
/// and cannot change (no mutation).
pub fn simulate(params: &EvolutionParams, generations: u32, seed: u64) -> Result<Vec<f64>, String> {
    params.validate()?;
    let mut rng = SplitMix64::new(seed);
    let n = params.pop_size;
    let mut carriers = (params.initial_freq * n as f64).round() as u32;
    let mut out = vec![carriers as f64 / n as f64];
    let no_mutation = params.mutation_gain == 0.0 && params.mutation_loss == 0.0;
    for _ in 0..generations {
        let p = carriers as f64 / n as f64;
        if no_mutation && (carriers == 0 || carriers == n) {
            break;
        }
        let p_sel = p * (1.0 + params.selection) / (1.0 + params.selection * p);
        let p_next = p_sel * (1.0 - params.mutation_loss) + (1.0 - p_sel) * params.mutation_gain;
        carriers = (0..n).filter(|_| rng.next_f64() < p_next).count() as u32;
        out.push(carriers as f64 / n as f64);
    }
    Ok(out)
}

#[derive(Debug, PartialEq)]
pub struct Summary {
    pub replicates: u32,
    /// Runs that ended with everyone carrying the variant.
    pub fixed: u32,
    /// Runs that ended with nobody carrying it.
    pub lost: u32,
    pub mean_final_freq: f64,
}

/// Run many independent replicates (seeds derived from `seed`).
pub fn replicate(
    params: &EvolutionParams,
    generations: u32,
    replicates: u32,
    seed: u64,
) -> Result<Summary, String> {
    params.validate()?;
    let mut seeds = SplitMix64::new(seed);
    let (mut fixed, mut lost, mut sum) = (0, 0, 0.0);
    for _ in 0..replicates {
        let run = simulate(params, generations, seeds.next_u64())?;
        let last = *run.last().expect("run has generation 0");
        if last >= 1.0 {
            fixed += 1;
        } else if last <= 0.0 {
            lost += 1;
        }
        sum += last;
    }
    Ok(Summary {
        replicates,
        fixed,
        lost,
        mean_final_freq: sum / replicates.max(1) as f64,
    })
}
