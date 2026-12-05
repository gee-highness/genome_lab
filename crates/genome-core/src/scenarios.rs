//! Population scenarios and breeding/resistance models for teaching (all labelled RoughEstimate):
//! heterozygote advantage (sickle cell and malaria), bottleneck and founder effect, antibiotic or
//! antiviral courses (MDR-TB, HIV adherence), and artificial selection (breeding). No pathogen sequences.
use crate::rng::SplitMix64;
use crate::sample::{binomial, normal};
use serde::{Deserialize, Serialize};

// ---------- one gene, genotype fitness ----------
#[derive(Debug, Clone, Deserialize)]
pub struct SelectionParams {
    pub n: u32,
    /// Starting frequency of allele "a" (for sickle cell: HbS).
    pub p0: f64,
    /// Fitness of AA, Aa, aa (0 to 1.5).
    pub w: [f64; 3],
    pub generations: u32,
    pub replicates: u32,
    pub seed: u64,
}
#[derive(Debug, Clone, Serialize)]
pub struct SelectionResult {
    pub freq: Vec<Vec<f64>>,
    pub mean: Vec<f64>,
    /// Frequency of "a" where selection balances, if the heterozygote is fittest.
    pub equilibrium: Option<f64>,
    pub reading: String,
}

pub fn selection(p: &SelectionParams) -> Result<SelectionResult, String> {
    if !(2..=100_000).contains(&p.n)
        || !(0.0..=1.0).contains(&p.p0)
        || !(1..=1000).contains(&p.generations)
        || !(1..=50).contains(&p.replicates)
    {
        return Err(
            "n 2 to 100000, start frequency 0 to 1, generations 1 to 1000, replicates 1 to 50"
                .into(),
        );
    }
    if p.w.iter().any(|x| !(0.0..=1.5).contains(x)) || p.w.iter().all(|x| *x == 0.0) {
        return Err("fitness values must be 0 to 1.5 and not all zero".into());
    }
    let mut freq = Vec::new();
    for r in 0..p.replicates {
        let mut rng = SplitMix64::new(p.seed.wrapping_add(r as u64 * 7919));
        let mut x = p.p0; // frequency of 'a'
        let mut t = vec![x];
        for _ in 0..p.generations {
            let (pp, qq) = (1.0 - x, x);
            let wbar = pp * pp * p.w[0] + 2.0 * pp * qq * p.w[1] + qq * qq * p.w[2];
            let xs = if wbar > 0.0 {
                (pp * qq * p.w[1] + qq * qq * p.w[2]) / wbar
            } else {
                x
            };
            x = binomial(&mut rng, 2 * p.n as u64, xs.clamp(0.0, 1.0)) as f64 / (2.0 * p.n as f64);
            t.push(x);
        }
        freq.push(t);
    }
    let mean = (0..=p.generations as usize)
        .map(|g| freq.iter().map(|f| f[g]).sum::<f64>() / freq.len() as f64)
        .collect();
    let (s, t) = (p.w[1] - p.w[0], p.w[1] - p.w[2]);
    let equilibrium = if s > 0.0 && t > 0.0 {
        Some(s / (s + t))
    } else {
        None
    };
    let reading = match equilibrium {
        Some(e) => format!("The heterozygote is fittest, so both alleles are kept: selection balances at about {:.0}% for allele a (balancing selection). Small populations also drift around this value.", e * 100.0),
        None => "No heterozygote advantage here, so selection pushes one allele towards loss or fixation (drift adds chance, most strongly in small populations).".into(),
    };
    Ok(SelectionResult {
        freq,
        mean,
        equilibrium,
        reading,
    })
}

// ---------- drift with population size changes ----------
#[derive(Debug, Clone, Deserialize)]
pub struct DriftParams {
    /// (from generation, population size) steps, sorted; the first must start at generation 0.
    pub sizes: Vec<(u32, u32)>,
    pub p0: f64,
    pub generations: u32,
    pub replicates: u32,
    pub seed: u64,
}
#[derive(Debug, Clone, Serialize)]
pub struct DriftResult {
    pub freq: Vec<Vec<f64>>,
    pub heterozygosity: Vec<f64>,
    pub fixed_or_lost: u32,
    pub reading: String,
}

pub fn drift(p: &DriftParams) -> Result<DriftResult, String> {
    if p.sizes.is_empty()
        || p.sizes[0].0 != 0
        || p.sizes.iter().any(|(_, n)| !(2..=100_000).contains(n))
        || p.sizes.windows(2).any(|w| w[0].0 >= w[1].0)
    {
        return Err(
            "sizes: start at generation 0, increasing generations, each size 2 to 100000".into(),
        );
    }
    if !(0.0..=1.0).contains(&p.p0)
        || !(1..=2000).contains(&p.generations)
        || !(1..=100).contains(&p.replicates)
    {
        return Err("start frequency 0 to 1, generations 1 to 2000, replicates 1 to 100".into());
    }
    let size_at = |g: u32| {
        p.sizes
            .iter()
            .rev()
            .find(|(s, _)| *s <= g)
            .map(|(_, n)| *n)
            .unwrap()
    };
    let mut freq = Vec::new();
    for r in 0..p.replicates {
        let mut rng = SplitMix64::new(p.seed.wrapping_add(r as u64 * 104729));
        let mut x = p.p0;
        let mut t = vec![x];
        for g in 0..p.generations {
            let n = size_at(g) as u64;
            x = binomial(&mut rng, 2 * n, x) as f64 / (2.0 * n as f64);
            t.push(x);
        }
        freq.push(t);
    }
    let het = (0..=p.generations as usize)
        .map(|g| freq.iter().map(|f| 2.0 * f[g] * (1.0 - f[g])).sum::<f64>() / freq.len() as f64)
        .collect();
    let fixed = freq
        .iter()
        .filter(|f| {
            let l = f[f.len() - 1];
            l == 0.0 || l == 1.0
        })
        .count() as u32;
    Ok(DriftResult { freq, heterozygosity: het, fixed_or_lost: fixed, reading: "A small population (a bottleneck, or a few founders) loses variety quickly by chance alone: heterozygosity falls and alleles are lost or fixed, even without selection.".into() })
}

// ---------- drug course ----------
#[derive(Debug, Clone, Deserialize)]
pub struct CourseParams {
    /// Starting number of microbes or virus particles (1 to 1e12).
    pub start: f64,
    /// Fraction of them already resistant before any drug (for example 1e-6).
    pub resistant_fraction: f64,
    /// Growth per day when free (1.0 to 3.0; 1.5 = 50% more each day).
    pub growth: f64,
    /// Resistant strains grow a little slower (cost, 0 to 0.5).
    pub resistance_cost: f64,
    /// Fraction of sensitive microbes killed each day the drug is taken (0 to 1).
    pub kill_sensitive: f64,
    /// Fraction of resistant microbes killed each day the drug is taken (0 to 1).
    pub kill_resistant: f64,
    /// Chance the dose is taken on a given day (adherence, 0 to 1).
    pub adherence: f64,
    /// Day the patient stops (after this no more doses).
    pub stop_day: u32,
    pub days: u32,
    /// Most microbes the body can hold.
    pub capacity: f64,
    pub seed: u64,
}
#[derive(Debug, Clone, Serialize)]
pub struct CourseResult {
    pub sensitive: Vec<f64>,
    pub resistant: Vec<f64>,
    pub doses_taken: u32,
    pub outcome: String,
    pub reading: String,
}

pub fn course(p: &CourseParams) -> Result<CourseResult, String> {
    let ok = (1.0..=1e12).contains(&p.start)
        && (0.0..=1.0).contains(&p.resistant_fraction)
        && (1.0..=3.0).contains(&p.growth)
        && (0.0..=0.5).contains(&p.resistance_cost)
        && (0.0..=1.0).contains(&p.kill_sensitive)
        && (0.0..=1.0).contains(&p.kill_resistant)
        && (0.0..=1.0).contains(&p.adherence)
        && (1..=730).contains(&p.days)
        && p.capacity >= p.start
        && p.capacity <= 1e13;
    if !ok {
        return Err("a setting is out of range".into());
    }
    let mut rng = SplitMix64::new(p.seed);
    let (mut s, mut r) = (
        p.start * (1.0 - p.resistant_fraction),
        p.start * p.resistant_fraction,
    );
    let (mut vs, mut vr) = (vec![s], vec![r]);
    let mut doses = 0;
    for d in 0..p.days {
        if d < p.stop_day && rng.next_f64() < p.adherence {
            doses += 1;
            s *= 1.0 - p.kill_sensitive;
            r *= 1.0 - p.kill_resistant;
        }
        s *= p.growth;
        r *= p.growth * (1.0 - p.resistance_cost);
        // below one particle the line dies out
        if s < 1.0 {
            s = 0.0;
        }
        if r < 1.0 {
            r = 0.0;
        }
        let tot = s + r;
        if tot > p.capacity {
            let f = p.capacity / tot;
            s *= f;
            r *= f;
        }
        vs.push(s);
        vr.push(r);
    }
    let tot = s + r;
    let (outcome, reading) = if tot < 1.0 {
        ("cleared", "The infection was cleared.")
    } else if r > s {
        ("resistant", "The surviving microbes are mostly resistant: the drug selected for them. Missing doses or stopping early gives resistant microbes room to grow, and they can spread to other people.")
    } else {
        ("relapse", "Some sensitive microbes survived and are growing back: the course was stopped too early or doses were missed. Finishing the whole course kills them all.")
    };
    Ok(CourseResult {
        sensitive: vs,
        resistant: vr,
        doses_taken: doses,
        outcome: outcome.into(),
        reading: reading.into(),
    })
}

// ---------- artificial selection (breeding) ----------
#[derive(Debug, Clone, Deserialize)]
pub struct BreedingParams {
    pub n: u32,
    pub mean0: f64,
    /// Standard deviation of the trait in the starting population.
    pub sd: f64,
    /// Share of the variation that is inherited (0 to 1).
    pub heritability: f64,
    /// Share of animals or plants chosen as parents (0.02 to 1).
    pub selected: f64,
    pub generations: u32,
    pub seed: u64,
}
#[derive(Debug, Clone, Serialize)]
pub struct BreedingResult {
    pub mean: Vec<f64>,
    pub predicted: Vec<f64>,
    pub selection_differential: Vec<f64>,
    /// Rough inbreeding level after each generation (0 to 1).
    pub inbreeding: Vec<f64>,
    pub reading: String,
}

pub fn breeding(p: &BreedingParams) -> Result<BreedingResult, String> {
    if !(10..=20_000).contains(&p.n)
        || p.sd <= 0.0
        || !(0.0..=1.0).contains(&p.heritability)
        || !(0.02..=1.0).contains(&p.selected)
        || !(1..=100).contains(&p.generations)
    {
        return Err("n 10 to 20000, sd above 0, heritability 0 to 1, selected 0.02 to 1, generations 1 to 100".into());
    }
    let mut rng = SplitMix64::new(p.seed);
    let va0 = p.heritability * p.sd * p.sd;
    let ve = (1.0 - p.heritability) * p.sd * p.sd;
    let mut bv: Vec<f64> = (0..p.n)
        .map(|_| p.mean0 + va0.sqrt() * normal(&mut rng))
        .collect();
    let mut means = Vec::new();
    let (mut pred, mut sdiff, mut inb) = (vec![p.mean0], vec![], vec![0.0]);
    let mut pm = p.mean0;
    let keep = ((p.n as f64 * p.selected).round() as usize).clamp(2, p.n as usize);
    let ne = (keep as f64).max(2.0);
    for g in 0..=p.generations {
        let mut ph: Vec<(f64, f64)> = bv
            .iter()
            .map(|a| (a + ve.sqrt() * normal(&mut rng), *a))
            .collect();
        let m = ph.iter().map(|x| x.0).sum::<f64>() / ph.len() as f64;
        means.push(m);
        if g == p.generations {
            break;
        }
        ph.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap());
        let parents: Vec<f64> = ph.iter().take(keep).map(|x| x.1).collect();
        let sel_mean = ph.iter().take(keep).map(|x| x.0).sum::<f64>() / keep as f64;
        let s = sel_mean - m;
        sdiff.push(s);
        pm += p.heritability * s; // breeder's equation R = h^2 S
        pred.push(pm);
        let va_par = {
            let mu = parents.iter().sum::<f64>() / parents.len() as f64;
            parents.iter().map(|a| (a - mu).powi(2)).sum::<f64>() / parents.len() as f64
        };
        let _ = va_par;
        bv = (0..p.n)
            .map(|_| {
                let a = parents[(rng.next_u64() % parents.len() as u64) as usize];
                let b = parents[(rng.next_u64() % parents.len() as u64) as usize];
                (a + b) / 2.0 + (va0 / 2.0).sqrt() * normal(&mut rng)
            })
            .collect();
        inb.push(1.0 - (1.0 - 1.0 / (2.0 * ne)).powi(g as i32 + 1));
    }
    let gain = means[means.len() - 1] - means[0];
    let reading = format!(
        "Average rose by {:.2} over {} generations. The breeder's equation predicts each generation's gain as heritability x the gap between parents and the whole group. Choosing very few parents speeds progress but raises inbreeding ({:.0}% by the end), which can cause health problems.",
        gain, p.generations, inb.last().copied().unwrap_or(0.0) * 100.0
    );
    Ok(BreedingResult {
        mean: means,
        predicted: pred,
        selection_differential: sdiff,
        inbreeding: inb,
        reading,
    })
}
