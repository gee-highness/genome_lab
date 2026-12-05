//! Variation lab (EGCSE 2.5b, IGCSE 18, A level, NGSS LS3-3): one trait controlled by many genes plus the
//! environment gives a bell-shaped (continuous) spread; one gene gives separate classes (discontinuous).
use crate::rng::SplitMix64;
use crate::sample::normal;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct PolygenicParams {
    /// Genes (loci) affecting the trait, 1 to 50.
    pub loci: u32,
    /// Frequency of the "tall" allele at every locus (0 to 1).
    pub allele_freq: f64,
    /// How much each "tall" allele adds.
    pub effect: f64,
    /// Standard deviation of the environment's effect.
    pub env_sd: f64,
    pub n: u32,
    pub bins: u32,
    pub seed: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct PolygenicResult {
    /// (lower edge of bin, number of individuals)
    pub histogram: Vec<(f64, u32)>,
    pub bin_width: f64,
    pub mean: f64,
    pub sd: f64,
    pub genetic_variance: f64,
    pub environment_variance: f64,
    /// Share of the variation due to genes in this group (broad-sense heritability), 0 to 1.
    pub heritability: f64,
    pub reading: String,
}

pub fn run(p: &PolygenicParams) -> Result<PolygenicResult, String> {
    if !(1..=50).contains(&p.loci) || !(10..=50_000).contains(&p.n) || !(5..=60).contains(&p.bins) {
        return Err("loci 1 to 50, individuals 10 to 50000, bins 5 to 60".into());
    }
    if !(0.0..=1.0).contains(&p.allele_freq) || p.effect < 0.0 || p.env_sd < 0.0 {
        return Err(
            "frequency must be 0 to 1; effect and environment spread cannot be negative".into(),
        );
    }
    let mut rng = SplitMix64::new(p.seed);
    let (mut g, mut v) = (
        Vec::with_capacity(p.n as usize),
        Vec::with_capacity(p.n as usize),
    );
    for _ in 0..p.n {
        let copies = (0..2 * p.loci)
            .filter(|_| rng.next_f64() < p.allele_freq)
            .count() as f64;
        let gv = copies * p.effect;
        g.push(gv);
        v.push(gv + p.env_sd * normal(&mut rng));
    }
    let mean = crate::stats::mean(&v);
    let sd = crate::stats::sd(&v);
    let gvar = crate::stats::sd(&g).powi(2);
    let tvar = sd * sd;
    let (lo, hi) = v
        .iter()
        .fold((f64::MAX, f64::MIN), |(a, b), x| (a.min(*x), b.max(*x)));
    let width = ((hi - lo) / p.bins as f64).max(1e-9);
    let mut counts = vec![0u32; p.bins as usize];
    for x in &v {
        let i = (((x - lo) / width) as usize).min(p.bins as usize - 1);
        counts[i] += 1;
    }
    let h = if tvar > 0.0 {
        (gvar / tvar).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let reading = if p.loci == 1 && p.env_sd == 0.0 {
        "One gene and no environment: the traits fall into a few separate classes (discontinuous variation)."
    } else if p.loci >= 5 {
        "Many genes plus the environment blur into a smooth bell-shaped curve (continuous variation), like height."
    } else {
        "A few genes: the classes start to blend as the environment adds spread."
    };
    Ok(PolygenicResult {
        histogram: counts
            .iter()
            .enumerate()
            .map(|(i, c)| (lo + i as f64 * width, *c))
            .collect(),
        bin_width: width,
        mean,
        sd,
        genetic_variance: gvar,
        environment_variance: (tvar - gvar).max(0.0),
        heritability: h,
        reading: reading.into(),
    })
}
