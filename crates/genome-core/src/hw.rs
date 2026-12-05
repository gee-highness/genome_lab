//! Hardy-Weinberg equilibrium (A level, IB, AP, university): expected genotype counts and a chi-square test.
use crate::stats::chi2_p;
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct HwExpected {
    pub p: f64,
    pub q: f64,
    pub aa: f64,
    pub ab: f64,
    pub bb: f64,
}

/// Genotype frequencies p^2, 2pq, q^2 for allele frequency `p`.
pub fn expected(p: f64) -> Result<HwExpected, String> {
    if !(0.0..=1.0).contains(&p) {
        return Err("allele frequency must be between 0 and 1".into());
    }
    let q = 1.0 - p;
    Ok(HwExpected {
        p,
        q,
        aa: p * p,
        ab: 2.0 * p * q,
        bb: q * q,
    })
}

#[derive(Debug, Clone, Serialize)]
pub struct HwTest {
    pub n: u32,
    pub p: f64,
    pub q: f64,
    pub observed: [u32; 3],
    pub expected: [f64; 3],
    pub chi_square: f64,
    pub df: u32,
    pub p_value: f64,
    pub in_equilibrium: bool,
    pub reading: String,
}

/// Test observed counts [AA, Aa, aa] against Hardy-Weinberg (1 degree of freedom).
pub fn test(obs: [u32; 3]) -> Result<HwTest, String> {
    let n: u32 = obs.iter().sum();
    if n < 2 {
        return Err("need at least 2 individuals".into());
    }
    let p = (2.0 * obs[0] as f64 + obs[1] as f64) / (2.0 * n as f64);
    let e = expected(p)?;
    let ex = [e.aa * n as f64, e.ab * n as f64, e.bb * n as f64];
    if ex.iter().any(|v| *v <= 0.0) {
        return Err(
            "one allele is missing, so there is nothing to test (frequency is 0 or 1)".into(),
        );
    }
    let chi: f64 = (0..3)
        .map(|i| (obs[i] as f64 - ex[i]).powi(2) / ex[i])
        .sum();
    let pv = chi2_p(chi, 1.0);
    let reading = if pv >= 0.05 {
        "Counts fit Hardy-Weinberg (p at least 0.05): no sign that selection, migration, non-random mating or drift is acting on this gene."
    } else {
        "Counts do not fit Hardy-Weinberg (p below 0.05): something may be acting on this gene, for example selection, migration, inbreeding or a small population."
    };
    Ok(HwTest {
        n,
        p,
        q: 1.0 - p,
        observed: obs,
        expected: ex,
        chi_square: chi,
        df: 1,
        p_value: pv,
        in_equilibrium: pv >= 0.05,
        reading: reading.into(),
    })
}
