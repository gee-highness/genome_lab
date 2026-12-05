//! Pedigree analysis (EGCSE 2.4, IGCSE, CAPS, medical genetics teaching). Works out which patterns of
//! inheritance fit a family tree and the chance that each person carries the changed allele.
//! Education only: made-up families, never a diagnosis or a risk estimate for a real person.
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Deserialize)]
pub struct Person {
    pub id: String,
    /// "M" or "F"
    pub sex: String,
    pub affected: bool,
    pub father: Option<String>,
    pub mother: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub enum Mode {
    AutosomalDominant,
    AutosomalRecessive,
    XLinkedRecessive,
    XLinkedDominant,
}

pub const MODES: [Mode; 4] = [
    Mode::AutosomalDominant,
    Mode::AutosomalRecessive,
    Mode::XLinkedRecessive,
    Mode::XLinkedDominant,
];

impl Mode {
    pub fn name(self) -> &'static str {
        match self {
            Mode::AutosomalDominant => "Autosomal dominant",
            Mode::AutosomalRecessive => "Autosomal recessive",
            Mode::XLinkedRecessive => "X-linked recessive",
            Mode::XLinkedDominant => "X-linked dominant",
        }
    }
    fn x_linked(self) -> bool {
        matches!(self, Mode::XLinkedRecessive | Mode::XLinkedDominant)
    }
    fn shows(self, male: bool, count: u8) -> bool {
        match self {
            Mode::AutosomalDominant | Mode::XLinkedDominant => count >= 1,
            Mode::AutosomalRecessive => count == 2,
            Mode::XLinkedRecessive => (male && count == 1) || (!male && count == 2),
        }
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct PersonResult {
    pub id: String,
    /// Chance of carrying 0, 1 or 2 copies of the changed allele (males on the X: 0 or 1).
    pub copies: [f64; 3],
}

#[derive(Debug, Clone, Serialize)]
pub struct ModeResult {
    pub mode: Mode,
    pub name: &'static str,
    pub fits: bool,
    /// Relative likelihood of the family under this pattern (bigger is a better fit); 0 if it cannot happen.
    pub likelihood: f64,
    pub people: Vec<PersonResult>,
}

#[derive(Debug, Clone, Serialize)]
pub struct PedigreeAnalysis {
    pub results: Vec<ModeResult>,
    pub reading: String,
}

struct Ind {
    male: bool,
    affected: bool,
    parents: Option<(usize, usize)>, // (father, mother)
}

/// Probability that a parent with `count` copies passes the changed allele to a child of the given sex.
fn transmit(mode: Mode, parent_male: bool, count: u8, child_male: bool) -> f64 {
    if mode.x_linked() {
        if parent_male {
            if child_male {
                0.0
            } else {
                count as f64
            } // fathers give their X to daughters only
        } else {
            count as f64 / 2.0
        }
    } else {
        count as f64 / 2.0
    }
}

fn child_prob(mode: Mode, fa: u8, mo: u8, child_male: bool, child: u8) -> f64 {
    let pm = transmit(mode, false, mo, child_male);
    if mode.x_linked() && child_male {
        return if child == 1 {
            pm
        } else if child == 0 {
            1.0 - pm
        } else {
            0.0
        };
    }
    let pf = transmit(mode, true, fa, child_male);
    match child {
        0 => (1.0 - pm) * (1.0 - pf),
        1 => pm * (1.0 - pf) + (1.0 - pm) * pf,
        2 => pm * pf,
        _ => 0.0,
    }
}

fn prior(mode: Mode, male: bool, count: u8, q: f64) -> f64 {
    if mode.x_linked() && male {
        return match count {
            0 => 1.0 - q,
            1 => q,
            _ => 0.0,
        };
    }
    match count {
        0 => (1.0 - q).powi(2),
        1 => 2.0 * q * (1.0 - q),
        2 => q * q,
        _ => 0.0,
    }
}

pub fn analyse(people: &[Person], q: f64) -> Result<PedigreeAnalysis, String> {
    if people.is_empty() || people.len() > 30 {
        return Err("a pedigree needs 1 to 30 people".into());
    }
    if !(0.0001..=0.5).contains(&q) {
        return Err("allele frequency in the population must be between 0.0001 and 0.5".into());
    }
    let idx: HashMap<&str, usize> = people
        .iter()
        .enumerate()
        .map(|(i, p)| (p.id.as_str(), i))
        .collect();
    if idx.len() != people.len() {
        return Err("every person needs a different id".into());
    }
    let mut inds = Vec::new();
    for p in people {
        if p.sex != "M" && p.sex != "F" {
            return Err(format!("{}: sex must be M or F", p.id));
        }
        let parents = match (&p.father, &p.mother) {
            (None, None) => None,
            (Some(f), Some(m)) => {
                let fi = *idx
                    .get(f.as_str())
                    .ok_or(format!("{}: father {f:?} not in the family", p.id))?;
                let mi = *idx
                    .get(m.as_str())
                    .ok_or(format!("{}: mother {m:?} not in the family", p.id))?;
                if people[fi].sex != "M" || people[mi].sex != "F" {
                    return Err(format!("{}: father must be M and mother F", p.id));
                }
                Some((fi, mi))
            }
            _ => return Err(format!("{}: give both parents or neither", p.id)),
        };
        inds.push(Ind {
            male: p.sex == "M",
            affected: p.affected,
            parents,
        });
    }
    // order: parents before children
    let n = inds.len();
    let mut order = Vec::new();
    let mut done = vec![false; n];
    while order.len() < n {
        let before = order.len();
        for i in 0..n {
            if !done[i]
                && inds[i]
                    .parents
                    .map(|(f, m)| done[f] && done[m])
                    .unwrap_or(true)
            {
                done[i] = true;
                order.push(i);
            }
        }
        if order.len() == before {
            return Err("the family tree loops back on itself".into());
        }
    }
    let mut results = Vec::new();
    for mode in MODES {
        let mut count = vec![0u8; n];
        let mut tally = vec![[0.0f64; 3]; n];
        let mut total = 0.0;
        let mut nodes = 0u64;
        #[allow(clippy::too_many_arguments)]
        fn dfs(
            k: usize,
            order: &[usize],
            inds: &[Ind],
            mode: Mode,
            q: f64,
            count: &mut Vec<u8>,
            w: f64,
            total: &mut f64,
            tally: &mut Vec<[f64; 3]>,
            nodes: &mut u64,
        ) -> Result<(), String> {
            *nodes += 1;
            if *nodes > 4_000_000 {
                return Err("this family is too complicated to analyse; try fewer people".into());
            }
            if k == order.len() {
                *total += w;
                for (i, c) in count.iter().enumerate() {
                    tally[i][*c as usize] += w;
                }
                return Ok(());
            }
            let i = order[k];
            let max = if mode.x_linked() && inds[i].male {
                1
            } else {
                2
            };
            for c in 0..=max {
                if mode.shows(inds[i].male, c) != inds[i].affected {
                    continue;
                }
                let p = match inds[i].parents {
                    None => prior(mode, inds[i].male, c, q),
                    Some((f, m)) => child_prob(mode, count[f], count[m], inds[i].male, c),
                };
                if p == 0.0 {
                    continue;
                }
                count[i] = c;
                dfs(
                    k + 1,
                    order,
                    inds,
                    mode,
                    q,
                    count,
                    w * p,
                    total,
                    tally,
                    nodes,
                )?;
            }
            Ok(())
        }
        dfs(
            0, &order, &inds, mode, q, &mut count, 1.0, &mut total, &mut tally, &mut nodes,
        )?;
        let fits = total > 0.0;
        let people_res = people
            .iter()
            .enumerate()
            .map(|(i, p)| PersonResult {
                id: p.id.clone(),
                copies: if fits {
                    [
                        tally[i][0] / total,
                        tally[i][1] / total,
                        tally[i][2] / total,
                    ]
                } else {
                    [0.0; 3]
                },
            })
            .collect();
        results.push(ModeResult {
            mode,
            name: mode.name(),
            fits,
            likelihood: total,
            people: people_res,
        });
    }
    let fitting: Vec<&str> = results.iter().filter(|r| r.fits).map(|r| r.name).collect();
    let reading = match fitting.len() {
        0 => "No simple single-gene pattern fits this family. Check the entries, or the trait may involve several genes, new mutations or non-genetic causes.".to_string(),
        1 => format!("Only one pattern fits: {}.", fitting[0]),
        _ => format!("These patterns can all explain the family: {}. Look for features that tell them apart: affected children of unaffected parents suggest recessive; every affected person having an affected parent suggests dominant; affected males passing it to no sons but all daughters suggests X-linked.", fitting.join(", ")),
    };
    Ok(PedigreeAnalysis { results, reading })
}
