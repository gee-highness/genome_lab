//! Sequence comparison for the Tree lab (AP Unit 7, IB D4, A level): global alignment and a UPGMA tree.
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct Alignment {
    pub a: String,
    pub b: String,
    pub matches: usize,
    pub length: usize,
    pub identity: f64,
    pub score: i32,
}

/// Needleman-Wunsch global alignment, match +2, mismatch -1, gap -2 (a simple teaching score).
pub fn align(a: &str, b: &str) -> Result<Alignment, String> {
    let (x, y): (Vec<u8>, Vec<u8>) = (a.bytes().collect(), b.bytes().collect());
    if x.is_empty() || y.is_empty() || x.len() > 2500 || y.len() > 2500 {
        return Err("sequences must be 1 to 2500 letters".into());
    }
    let (n, m) = (x.len(), y.len());
    let w = m + 1;
    let mut s = vec![0i32; (n + 1) * w];
    let mut t = vec![0u8; (n + 1) * w]; // 0 diag, 1 up, 2 left
    for i in 1..=n {
        s[i * w] = -2 * i as i32;
        t[i * w] = 1;
    }
    for j in 1..=m {
        s[j] = -2 * j as i32;
        t[j] = 2;
    }
    for i in 1..=n {
        for j in 1..=m {
            let d = s[(i - 1) * w + j - 1] + if x[i - 1] == y[j - 1] { 2 } else { -1 };
            let u = s[(i - 1) * w + j] - 2;
            let l = s[i * w + j - 1] - 2;
            let (v, dir) = if d >= u && d >= l {
                (d, 0)
            } else if u >= l {
                (u, 1)
            } else {
                (l, 2)
            };
            s[i * w + j] = v;
            t[i * w + j] = dir;
        }
    }
    let (mut i, mut j) = (n, m);
    let (mut ra, mut rb) = (Vec::new(), Vec::new());
    while i > 0 || j > 0 {
        match t[i * w + j] {
            0 => {
                ra.push(x[i - 1]);
                rb.push(y[j - 1]);
                i -= 1;
                j -= 1;
            }
            1 => {
                ra.push(x[i - 1]);
                rb.push(b'-');
                i -= 1;
            }
            _ => {
                ra.push(b'-');
                rb.push(y[j - 1]);
                j -= 1;
            }
        }
    }
    ra.reverse();
    rb.reverse();
    let matches = ra
        .iter()
        .zip(&rb)
        .filter(|(p, q)| p == q && **p != b'-')
        .count();
    let length = ra.len();
    Ok(Alignment {
        a: String::from_utf8(ra).unwrap(),
        b: String::from_utf8(rb).unwrap(),
        matches,
        length,
        identity: matches as f64 / length as f64,
        score: s[n * w + m],
    })
}

#[derive(Debug, Clone, Serialize)]
pub struct TreeNode {
    pub name: Option<String>,
    /// Distance from this node down to its leaves (0 for a leaf).
    pub height: f64,
    pub children: Vec<TreeNode>,
}

/// UPGMA tree from a distance matrix.
pub fn upgma(names: &[String], dist: &[Vec<f64>]) -> Result<TreeNode, String> {
    let n = names.len();
    if n < 2 || dist.len() != n || dist.iter().any(|r| r.len() != n) {
        return Err("need at least 2 sequences and a square distance matrix".into());
    }
    let mut nodes: Vec<Option<(TreeNode, usize)>> = names
        .iter()
        .map(|s| {
            Some((
                TreeNode {
                    name: Some(s.clone()),
                    height: 0.0,
                    children: vec![],
                },
                1,
            ))
        })
        .collect();
    let mut d: Vec<Vec<f64>> = dist.to_vec();
    let mut live = n;
    while live > 1 {
        let (mut bi, mut bj, mut best) = (0, 0, f64::MAX);
        for i in 0..n {
            for j in i + 1..n {
                if nodes[i].is_some() && nodes[j].is_some() && d[i][j] < best {
                    best = d[i][j];
                    bi = i;
                    bj = j;
                }
            }
        }
        let (a, na) = nodes[bi].take().unwrap();
        let (b, nb) = nodes[bj].take().unwrap();
        let merged = TreeNode {
            name: None,
            height: best / 2.0,
            children: vec![a, b],
        };
        for k in 0..n {
            if nodes[k].is_some() {
                let v = (d[bi][k] * na as f64 + d[bj][k] * nb as f64) / (na + nb) as f64;
                d[bi][k] = v;
                d[k][bi] = v;
            }
        }
        nodes[bi] = Some((merged, na + nb));
        live -= 1;
    }
    Ok(nodes.into_iter().flatten().next().unwrap().0)
}

pub fn newick(t: &TreeNode) -> String {
    fn go(t: &TreeNode, parent_h: f64, out: &mut String) {
        if t.children.is_empty() {
            out.push_str(
                &t.name
                    .clone()
                    .unwrap_or_default()
                    .replace([' ', '(', ')', ',', ':', ';'], "_"),
            );
        } else {
            out.push('(');
            for (i, c) in t.children.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                go(c, t.height, out);
            }
            out.push(')');
        }
        out.push_str(&format!(":{:.4}", (parent_h - t.height).max(0.0)));
    }
    let mut s = String::new();
    go(t, t.height, &mut s);
    s.push(';');
    s
}

/// Pairwise distance = 1 - identity, for every pair.
pub fn distance_matrix(seqs: &[String]) -> Result<Vec<Vec<f64>>, String> {
    let n = seqs.len();
    let mut d = vec![vec![0.0; n]; n];
    for i in 0..n {
        for j in i + 1..n {
            let a = align(&seqs[i], &seqs[j])?;
            d[i][j] = 1.0 - a.identity;
            d[j][i] = d[i][j];
        }
    }
    Ok(d)
}
