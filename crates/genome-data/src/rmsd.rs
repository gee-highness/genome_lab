//! Compare two predicted structures: optimal superposition (Horn's quaternion method)
//! of the C-alpha atoms, then root-mean-square deviation in angstroms.

fn ca_coords(pdb: &str) -> Vec<[f64; 3]> {
    pdb.lines()
        .filter(|l| l.starts_with("ATOM") && l.len() >= 54 && l.get(12..16) == Some(" CA "))
        .filter_map(|l| {
            Some([
                l.get(30..38)?.trim().parse().ok()?,
                l.get(38..46)?.trim().parse().ok()?,
                l.get(46..54)?.trim().parse().ok()?,
            ])
        })
        .collect()
}

fn centroid(p: &[[f64; 3]]) -> [f64; 3] {
    let n = p.len() as f64;
    let mut c = [0.0; 3];
    for a in p {
        for k in 0..3 {
            c[k] += a[k] / n;
        }
    }
    c
}

#[allow(clippy::needless_range_loop)]
/// Largest eigenvalue of a symmetric 4x4 matrix (cyclic Jacobi).
fn max_eigenvalue(mut a: [[f64; 4]; 4]) -> f64 {
    for _ in 0..60 {
        let mut off = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                if i != j {
                    off += a[i][j] * a[i][j];
                }
            }
        }
        if off < 1e-18 {
            break;
        }
        for p in 0..3 {
            for q in p + 1..4 {
                if a[p][q].abs() < 1e-300 {
                    continue;
                }
                let th = (a[q][q] - a[p][p]) / (2.0 * a[p][q]);
                let t = th.signum() / (th.abs() + (th * th + 1.0).sqrt());
                let t = if th == 0.0 { 1.0 } else { t };
                let c = 1.0 / (t * t + 1.0).sqrt();
                let s = t * c;
                for k in 0..4 {
                    let (akp, akq) = (a[k][p], a[k][q]);
                    a[k][p] = c * akp - s * akq;
                    a[k][q] = s * akp + c * akq;
                }
                for k in 0..4 {
                    let (apk, aqk) = (a[p][k], a[q][k]);
                    a[p][k] = c * apk - s * aqk;
                    a[q][k] = s * apk + c * aqk;
                }
            }
        }
    }
    (0..4).map(|i| a[i][i]).fold(f64::MIN, f64::max)
}

/// RMSD (angstroms) of C-alpha atoms after the best rigid superposition.
/// `None` when the structures have different numbers of residues or are empty.
#[allow(clippy::needless_range_loop)]
pub fn ca_rmsd(pdb_a: &str, pdb_b: &str) -> Option<f64> {
    let (a, b) = (ca_coords(pdb_a), ca_coords(pdb_b));
    if a.is_empty() || a.len() != b.len() {
        return None;
    }
    let (ca, cb) = (centroid(&a), centroid(&b));
    let mut s = [[0.0f64; 3]; 3];
    let mut ga = 0.0;
    for (p, q) in a.iter().zip(&b) {
        let x = [p[0] - ca[0], p[1] - ca[1], p[2] - ca[2]];
        let y = [q[0] - cb[0], q[1] - cb[1], q[2] - cb[2]];
        ga += x.iter().map(|v| v * v).sum::<f64>() + y.iter().map(|v| v * v).sum::<f64>();
        for i in 0..3 {
            for j in 0..3 {
                s[i][j] += x[i] * y[j];
            }
        }
    }
    let n = [
        [
            s[0][0] + s[1][1] + s[2][2],
            s[1][2] - s[2][1],
            s[2][0] - s[0][2],
            s[0][1] - s[1][0],
        ],
        [
            s[1][2] - s[2][1],
            s[0][0] - s[1][1] - s[2][2],
            s[0][1] + s[1][0],
            s[2][0] + s[0][2],
        ],
        [
            s[2][0] - s[0][2],
            s[0][1] + s[1][0],
            -s[0][0] + s[1][1] - s[2][2],
            s[1][2] + s[2][1],
        ],
        [
            s[0][1] - s[1][0],
            s[2][0] + s[0][2],
            s[1][2] + s[2][1],
            -s[0][0] - s[1][1] + s[2][2],
        ],
    ];
    let lam = max_eigenvalue(n);
    Some(((ga - 2.0 * lam) / a.len() as f64).max(0.0).sqrt())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pdb(points: &[[f64; 3]]) -> String {
        points
            .iter()
            .enumerate()
            .map(|(i, p)| {
                format!(
                    "ATOM  {:>5}  CA  ALA A{:>4}    {:8.3}{:8.3}{:8.3}  1.00 50.00           C",
                    i + 1,
                    i + 1,
                    p[0],
                    p[1],
                    p[2]
                )
            })
            .collect::<Vec<_>>()
            .join("\n")
    }

    const PTS: [[f64; 3]; 6] = [
        [0.0, 0.0, 0.0],
        [3.8, 0.0, 0.0],
        [5.0, 3.5, 0.0],
        [8.0, 4.0, 2.0],
        [9.0, 7.0, 5.0],
        [6.0, 9.0, 6.0],
    ];

    #[test]
    fn identical_is_zero_and_rotation_and_shift_do_not_matter() {
        let moved: Vec<[f64; 3]> = PTS
            .iter()
            .map(|p| [-p[1] + 10.0, p[0] - 4.0, p[2] + 7.0])
            .collect();
        let r = ca_rmsd(&pdb(&PTS), &pdb(&moved)).unwrap();
        assert!(r < 0.01, "{r}");
    }

    #[test]
    fn a_real_difference_is_positive_and_size_mismatch_is_none() {
        let mut bent = PTS;
        bent[5] = [-6.0, 9.0, 16.0];
        assert!(ca_rmsd(&pdb(&PTS), &pdb(&bent)).unwrap() > 0.5);
        assert!(ca_rmsd(&pdb(&PTS), &pdb(&PTS[..5])).is_none());
    }
}
