//! Small statistics toolkit for the experiment designer: mean, standard deviation, 95% interval
//! (Student t), and Welch's t-test. No external crates.

pub fn mean(x: &[f64]) -> f64 {
    if x.is_empty() {
        0.0
    } else {
        x.iter().sum::<f64>() / x.len() as f64
    }
}

/// Sample standard deviation (n - 1).
pub fn sd(x: &[f64]) -> f64 {
    if x.len() < 2 {
        return 0.0;
    }
    let m = mean(x);
    (x.iter().map(|v| (v - m).powi(2)).sum::<f64>() / (x.len() - 1) as f64).sqrt()
}

/// Regularised incomplete beta function I_x(a, b) (continued fraction, Numerical Recipes style).
fn betai(a: f64, b: f64, x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    if x >= 1.0 {
        return 1.0;
    }
    let ln_beta = ln_gamma(a + b) - ln_gamma(a) - ln_gamma(b);
    let front = (ln_beta + a * x.ln() + b * (1.0 - x).ln()).exp();
    if x < (a + 1.0) / (a + b + 2.0) {
        front * betacf(a, b, x) / a
    } else {
        1.0 - front * betacf(b, a, 1.0 - x) / b
    }
}

fn betacf(a: f64, b: f64, x: f64) -> f64 {
    let (qab, qap, qam) = (a + b, a + 1.0, a - 1.0);
    let tiny = 1e-300;
    let mut c = 1.0;
    let mut d = 1.0 - qab * x / qap;
    if d.abs() < tiny {
        d = tiny;
    }
    d = 1.0 / d;
    let mut h = d;
    for m in 1..300 {
        let m = m as f64;
        let m2 = 2.0 * m;
        let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
        d = 1.0 + aa * d;
        if d.abs() < tiny {
            d = tiny;
        }
        c = 1.0 + aa / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        h *= d * c;
        let aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
        d = 1.0 + aa * d;
        if d.abs() < tiny {
            d = tiny;
        }
        c = 1.0 + aa / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        let del = d * c;
        h *= del;
        if (del - 1.0).abs() < 1e-14 {
            break;
        }
    }
    h
}

/// Lanczos approximation of ln Gamma.
fn ln_gamma(x: f64) -> f64 {
    const C: [f64; 6] = [
        76.18009172947146,
        -86.50532032941677,
        24.01409824083091,
        -1.231739572450155,
        0.1208650973866179e-2,
        -0.5395239384953e-5,
    ];
    let mut y = x;
    let tmp = x + 5.5 - (x + 0.5) * (x + 5.5).ln();
    let mut ser = 1.000000000190015;
    for c in C {
        y += 1.0;
        ser += c / y;
    }
    -tmp + (2.5066282746310005 * ser / x).ln()
}

/// Two-sided p-value of Student's t with `df` degrees of freedom.
pub fn t_two_sided_p(t: f64, df: f64) -> f64 {
    betai(df / 2.0, 0.5, df / (df + t * t))
}

/// Critical value t* so that P(|T| < t*) = 0.95, by bisection.
pub fn t_crit_95(df: f64) -> f64 {
    let (mut lo, mut hi) = (0.0, 200.0);
    for _ in 0..80 {
        let mid = (lo + hi) / 2.0;
        if t_two_sided_p(mid, df) > 0.05 {
            lo = mid
        } else {
            hi = mid
        }
    }
    (lo + hi) / 2.0
}

#[derive(Clone, Debug, PartialEq)]
pub struct Summary {
    pub n: usize,
    pub mean: f64,
    pub sd: f64,
    pub ci_low: f64,
    pub ci_high: f64,
}

pub fn summarise(x: &[f64]) -> Summary {
    let n = x.len();
    let (m, s) = (mean(x), sd(x));
    let half = if n >= 2 {
        t_crit_95((n - 1) as f64) * s / (n as f64).sqrt()
    } else {
        0.0
    };
    Summary {
        n,
        mean: m,
        sd: s,
        ci_low: m - half,
        ci_high: m + half,
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct Welch {
    pub t: f64,
    pub df: f64,
    pub p: f64,
    pub diff: f64,
}

/// Welch's unequal-variance t-test of two groups (needs 2 or more in each).
pub fn welch(a: &[f64], b: &[f64]) -> Option<Welch> {
    if a.len() < 2 || b.len() < 2 {
        return None;
    }
    let (va, vb) = (
        sd(a).powi(2) / a.len() as f64,
        sd(b).powi(2) / b.len() as f64,
    );
    let se2 = va + vb;
    let diff = mean(b) - mean(a);
    if se2 == 0.0 {
        return Some(Welch {
            t: 0.0,
            df: (a.len() + b.len() - 2) as f64,
            p: if diff == 0.0 { 1.0 } else { 0.0 },
            diff,
        });
    }
    let t = diff / se2.sqrt();
    let df = se2.powi(2) / (va.powi(2) / (a.len() - 1) as f64 + vb.powi(2) / (b.len() - 1) as f64);
    Some(Welch {
        t,
        df,
        p: t_two_sided_p(t, df),
        diff,
    })
}

/// Upper tail of the chi-square distribution: P(X >= x) with `df` degrees of freedom.
pub fn chi2_p(x: f64, df: f64) -> f64 {
    if x <= 0.0 {
        return 1.0;
    }
    let (a, z) = (df / 2.0, x / 2.0);
    let gln = ln_gamma(a);
    if z < a + 1.0 {
        // series for the lower part
        let (mut ap, mut sum) = (a, 1.0 / a);
        let mut del = sum;
        for _ in 0..500 {
            ap += 1.0;
            del *= z / ap;
            sum += del;
            if del.abs() < sum.abs() * 1e-14 {
                break;
            }
        }
        1.0 - sum * (-z + a * z.ln() - gln).exp()
    } else {
        // continued fraction for the upper part (Lentz)
        let mut b = z + 1.0 - a;
        let mut c = 1.0 / 1e-300;
        let mut d = 1.0 / b;
        let mut h = d;
        for i in 1..500 {
            let an = -(i as f64) * (i as f64 - a);
            b += 2.0;
            d = an * d + b;
            if d.abs() < 1e-300 {
                d = 1e-300;
            }
            c = b + an / c;
            if c.abs() < 1e-300 {
                c = 1e-300;
            }
            d = 1.0 / d;
            let del = d * c;
            h *= del;
            if (del - 1.0).abs() < 1e-14 {
                break;
            }
        }
        (-z + a * z.ln() - gln).exp() * h
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn close(a: f64, b: f64, tol: f64) {
        assert!((a - b).abs() < tol, "{a} vs {b}");
    }

    #[test]
    fn known_t_values() {
        close(t_crit_95(1.0), 12.706, 0.01);
        close(t_crit_95(9.0), 2.262, 0.001);
        close(t_crit_95(30.0), 2.042, 0.001);
        close(t_two_sided_p(2.0, 10.0), 0.0734, 0.001);
    }

    #[test]
    fn summary_interval() {
        let s = summarise(&[10.0, 12.0, 11.0, 13.0, 9.0]);
        close(s.mean, 11.0, 1e-9);
        close(s.sd, 1.5811, 0.001);
        close(s.ci_low, 9.037, 0.01);
        close(s.ci_high, 12.963, 0.01);
    }

    #[test]
    fn welch_matches_reference() {
        // Reference computed with scipy.stats.ttest_ind(equal_var=False) (sign flipped: b minus a)
        let a = [
            27.5, 21.0, 19.0, 23.6, 17.0, 17.9, 16.9, 20.1, 21.9, 22.6, 23.1, 19.6, 19.0, 21.7,
            21.4,
        ];
        let b = [
            27.1, 22.0, 20.8, 23.4, 23.4, 23.5, 25.8, 22.0, 24.8, 20.2, 21.9, 22.1, 22.9, 22.0,
            24.0,
        ];
        let w = welch(&a, &b).unwrap();
        close(w.t, 2.58850, 0.0005);
        close(w.df, 24.1248, 0.01);
        close(w.p, 0.016081, 0.0001);
        assert!(welch(&[1.0], &b).is_none());
    }
}
