//! Small random-sampling helpers shared by the teaching models (no external crates).
use crate::rng::SplitMix64;

/// Standard normal (Box-Muller).
pub fn normal(rng: &mut SplitMix64) -> f64 {
    let u1 = rng.next_f64().max(1e-300);
    let u2 = rng.next_f64();
    (-2.0 * u1.ln()).sqrt() * (std::f64::consts::TAU * u2).cos()
}

/// Poisson (Knuth for small means, normal approximation for large).
pub fn poisson(rng: &mut SplitMix64, lambda: f64) -> u32 {
    if lambda <= 0.0 {
        return 0;
    }
    if lambda > 40.0 {
        return (lambda + lambda.sqrt() * normal(rng)).round().max(0.0) as u32;
    }
    let l = (-lambda).exp();
    let (mut k, mut p) = (0u32, 1.0);
    loop {
        p *= rng.next_f64();
        if p <= l {
            return k;
        }
        k += 1;
    }
}

/// Binomial(n, p): exact for small n, normal approximation when n p (1-p) is large.
pub fn binomial(rng: &mut SplitMix64, n: u64, p: f64) -> u64 {
    if n == 0 || p <= 0.0 {
        return 0;
    }
    if p >= 1.0 {
        return n;
    }
    let var = n as f64 * p * (1.0 - p);
    if var > 20.0 {
        let v = n as f64 * p + var.sqrt() * normal(rng);
        return v.round().clamp(0.0, n as f64) as u64;
    }
    if n <= 3000 {
        return (0..n).filter(|_| rng.next_f64() < p).count() as u64;
    }
    (poisson(rng, n as f64 * p) as u64).min(n)
}
