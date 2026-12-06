//! One place for the operations every front end needs, so desktop, web and tests agree.
//! No network access here: it is safe to compile to WebAssembly.

use genome_core::evolution::{replicate, simulate, EvolutionParams};
use genome_core::{classify_substitution, factors, translate, Edit, EditedSequence, Effect};
use serde::{Deserialize, Serialize};

#[derive(Serialize)]
pub struct FactorInfo {
    pub id: &'static str,
    pub name: &'static str,
    pub summary: &'static str,
    pub evidence: String,
}

pub fn list_factors() -> Vec<FactorInfo> {
    factors::all()
        .iter()
        .map(|f| FactorInfo {
            id: f.id(),
            name: f.name(),
            summary: f.summary(),
            evidence: format!("{:?}", f.evidence()),
        })
        .collect()
}

#[derive(Serialize)]
pub struct MutationResult {
    pub protein_before: String,
    pub protein_after: String,
    /// Synonymous, Missense, Nonsense, StopLoss or Invalid.
    pub kind: &'static str,
    pub from: Option<char>,
    pub to: Option<char>,
    /// 1-based protein residue affected, if the change alters one.
    pub residue: Option<usize>,
}

/// Change one letter of a coding sequence and describe the effect on the protein.
pub fn mutate_one(cds: &str, pos: usize, base: &str) -> Result<MutationResult, String> {
    let b = base.bytes().next().ok_or("choose a base")?;
    let mut seq = EditedSequence::new(&cds.to_uppercase()).map_err(|e| e.to_string())?;
    let before = seq.materialize();
    let effect = classify_substitution(&before, pos, b);
    seq.apply(Edit::Substitute { pos, base: b })
        .map_err(|e| e.to_string())?;
    let residue = match &effect {
        Effect::Missense { codon, .. }
        | Effect::Nonsense { codon }
        | Effect::StopLoss { codon } => Some(*codon),
        _ => None,
    };
    let (kind, from, to) = match effect {
        Effect::Synonymous => ("Synonymous", None, None),
        Effect::Missense { from, to, .. } => ("Missense", Some(from), Some(to)),
        Effect::Nonsense { .. } => ("Nonsense", None, None),
        Effect::StopLoss { .. } => ("StopLoss", None, None),
        Effect::Invalid => ("Invalid", None, None),
    };
    Ok(MutationResult {
        protein_before: translate(&before),
        protein_after: translate(&seq.materialize()),
        kind,
        from,
        to,
        residue,
    })
}

#[derive(Serialize)]
pub struct FactorRun {
    pub changes: usize,
    pub length_before: usize,
    pub length_after: usize,
    pub protein_before: String,
    pub protein_after: String,
    /// First amino acid (1-based) that differs, if any.
    pub first_protein_difference: Option<usize>,
    pub evidence: String,
}

/// Apply one factor card to a coding sequence and compare the proteins.
pub fn run_factor(cds: &str, factor: &str, rate: f64, seed: u64) -> Result<FactorRun, String> {
    if !(0.0..=1.0).contains(&rate) {
        return Err("rate must be between 0 and 1".into());
    }
    let card = factors::all()
        .into_iter()
        .find(|f| f.id() == factor)
        .ok_or("unknown factor")?;
    let mut seq = EditedSequence::new(&cds.to_uppercase()).map_err(|e| e.to_string())?;
    let before = seq.materialize();
    let changes = card.apply(&mut seq, rate, seed);
    let after = seq.materialize();
    let (pb, pa) = (translate(&before), translate(&after));
    let first = pb
        .chars()
        .zip(pa.chars())
        .position(|(a, b)| a != b)
        .or_else(|| (pb.len() != pa.len()).then(|| pb.len().min(pa.len())))
        .map(|i| i + 1);
    Ok(FactorRun {
        changes,
        length_before: before.len(),
        length_after: after.len(),
        protein_before: pb,
        protein_after: pa,
        first_protein_difference: first,
        evidence: format!("{:?}", card.evidence()),
    })
}

#[derive(Deserialize)]
#[serde(default)]
pub struct EvolveRequest {
    pub n: u32,
    pub p0: f64,
    pub s: f64,
    pub gain: f64,
    pub loss: f64,
    pub gens: u32,
    pub seed: u64,
    /// 0 = one run with its history; more = summary over that many runs.
    pub reps: u32,
}

impl Default for EvolveRequest {
    fn default() -> Self {
        Self {
            n: 100,
            p0: 0.1,
            s: 0.0,
            gain: 0.0,
            loss: 0.0,
            gens: 200,
            seed: 1,
            reps: 0,
        }
    }
}

#[derive(Serialize)]
pub struct EvolveResult {
    /// Variant frequency per generation (one-run mode only).
    pub frequencies: Vec<f64>,
    pub replicates: u32,
    pub fixed: u32,
    pub lost: u32,
    pub mean_final_freq: f64,
}

pub fn evolve(r: &EvolveRequest) -> Result<EvolveResult, String> {
    let p = EvolutionParams {
        pop_size: r.n,
        initial_freq: r.p0,
        selection: r.s,
        mutation_gain: r.gain,
        mutation_loss: r.loss,
    };
    if r.reps > 0 {
        let s = replicate(&p, r.gens, r.reps, r.seed)?;
        Ok(EvolveResult {
            frequencies: vec![],
            replicates: s.replicates,
            fixed: s.fixed,
            lost: s.lost,
            mean_final_freq: s.mean_final_freq,
        })
    } else {
        let f = simulate(&p, r.gens, r.seed)?;
        let last = *f.last().expect("generation 0 exists");
        Ok(EvolveResult {
            replicates: 1,
            fixed: (last >= 1.0) as u32,
            lost: (last <= 0.0) as u32,
            mean_final_freq: last,
            frequencies: f,
        })
    }
}

#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "snake_case")]
enum Request {
    Factors,
    MutateOne {
        cds: String,
        pos: usize,
        base: String,
    },
    RunFactor {
        cds: String,
        factor: String,
        rate: f64,
        seed: u64,
    },
    Evolve(EvolveRequest),
    Population(PopulationParams),
    Experiment(ExperimentRequest),
    Traits,
    CentralDogma {
        dna: String,
    },
    HwExpected {
        p: f64,
    },
    HwTest {
        observed: [u32; 3],
    },
    Dihybrid(genome_core::dihybrid::DihybridParams),
    Meiosis(genome_core::meiosis::MeiosisParams),
    Aneuploidy,
    Polygenic(genome_core::polygenic::PolygenicParams),
    Pedigree {
        people: Vec<genome_core::pedigree::Person>,
        q: f64,
    },
    Selection(genome_core::scenarios::SelectionParams),
    Drift(genome_core::scenarios::DriftParams),
    Course(genome_core::scenarios::CourseParams),
    Breeding(genome_core::scenarios::BreedingParams),
    Align {
        a: String,
        b: String,
    },
    Tree {
        names: Vec<String>,
        seqs: Vec<String>,
    },
    Enzymes,
    GelDigest {
        seq: String,
        enzymes: Vec<String>,
    },
    GelPcr {
        template: String,
        forward: String,
        reverse: String,
    },
    GelCase {
        seed: u64,
    },
    Cross {
        trait_id: String,
        mother: String,
        father: String,
        offspring: u32,
        seed: u64,
    },
}

fn to_json<T: Serialize>(r: Result<T, String>) -> String {
    match r {
        Ok(v) => serde_json::json!({ "ok": v }).to_string(),
        Err(e) => serde_json::json!({ "error": e }).to_string(),
    }
}

/// JSON in, JSON out: `{"op":"run_factor",...}` gives `{"ok":...}` or `{"error":"..."}`.
pub fn handle(request_json: &str) -> String {
    match serde_json::from_str::<Request>(request_json) {
        Err(e) => to_json::<()>(Err(format!("bad request: {e}"))),
        Ok(Request::Factors) => to_json(Ok(list_factors())),
        Ok(Request::MutateOne { cds, pos, base }) => to_json(mutate_one(&cds, pos, &base)),
        Ok(Request::RunFactor {
            cds,
            factor,
            rate,
            seed,
        }) => to_json(run_factor(&cds, &factor, rate, seed)),
        Ok(Request::Evolve(r)) => to_json(evolve(&r)),
        Ok(Request::Population(p)) => to_json(population(&p)),
        Ok(Request::Experiment(r)) => to_json(experiment(&r)),
        Ok(Request::HwExpected { p }) => to_json(genome_core::hw::expected(p)),
        Ok(Request::HwTest { observed }) => to_json(genome_core::hw::test(observed)),
        Ok(Request::Dihybrid(p)) => to_json(genome_core::dihybrid::cross(&p)),
        Ok(Request::Meiosis(p)) => to_json(genome_core::meiosis::run(&p)),
        Ok(Request::Aneuploidy) => to_json(Ok(genome_core::meiosis::aneuploidy_table())),
        Ok(Request::Polygenic(p)) => to_json(genome_core::polygenic::run(&p)),
        Ok(Request::Pedigree { people, q }) => to_json(genome_core::pedigree::analyse(&people, q)),
        Ok(Request::Selection(p)) => to_json(genome_core::scenarios::selection(&p)),
        Ok(Request::Drift(p)) => to_json(genome_core::scenarios::drift(&p)),
        Ok(Request::Course(p)) => to_json(genome_core::scenarios::course(&p)),
        Ok(Request::Breeding(p)) => to_json(genome_core::scenarios::breeding(&p)),
        Ok(Request::Align { a, b }) => to_json(genome_core::align::align(&a, &b)),
        Ok(Request::Tree { names, seqs }) => to_json(tree(&names, &seqs)),
        Ok(Request::Enzymes) => to_json(Ok(genome_core::gel::ENZYMES.to_vec())),
        Ok(Request::GelDigest { seq, enzymes }) => to_json(gel_digest(&seq, &enzymes)),
        Ok(Request::GelPcr {
            template,
            forward,
            reverse,
        }) => to_json(genome_core::gel::pcr(&template, &forward, &reverse)),
        Ok(Request::GelCase { seed }) => to_json(Ok(gel_case(seed))),
        Ok(Request::CentralDogma { dna }) => to_json(central_dogma(&dna)),
        Ok(Request::Traits) => to_json(Ok(genome_core::cross::TRAITS.to_vec())),
        Ok(Request::Cross {
            trait_id,
            mother,
            father,
            offspring,
            seed,
        }) => to_json(
            genome_core::cross::cross(&trait_id, &mother, &father, offspring, seed)
                .map_err(|e| e.to_string()),
        ),
    }
}

// ---- Populations and the experiment designer ----

use genome_core::population::run as run_population;
pub use genome_core::population::{PopulationParams, PopulationRun};
use genome_core::stats;

pub fn population(p: &PopulationParams) -> Result<PopulationRun, String> {
    run_population(p)
}

#[derive(Deserialize)]
pub struct ExperimentRequest {
    /// Settings for the control group.
    pub control: PopulationParams,
    /// Settings for the treatment group.
    pub treatment: PopulationParams,
    /// How many independent runs per group (2 to 200).
    pub replicates: u32,
    /// What to measure: "freq" (final frequency of `locus` in `area`), "fitness" (final mean fitness
    /// in `area`) or "diversity" (final gene diversity).
    pub measure: String,
    pub locus: u32,
    pub area: u32,
}

#[derive(Serialize)]
pub struct GroupStats {
    pub values: Vec<f64>,
    pub n: usize,
    pub mean: f64,
    pub sd: f64,
    pub ci_low: f64,
    pub ci_high: f64,
}

#[derive(Serialize)]
pub struct ExperimentResult {
    pub measure: String,
    pub control: GroupStats,
    pub treatment: GroupStats,
    /// treatment mean minus control mean.
    pub difference: f64,
    pub t: f64,
    pub df: f64,
    /// Two-sided p-value of Welch's t-test.
    pub p: f64,
    pub verdict: String,
    pub note: &'static str,
}

fn group(p: &PopulationParams, reps: u32, req: &ExperimentRequest) -> Result<GroupStats, String> {
    let mut values = Vec::with_capacity(reps as usize);
    for k in 0..reps {
        let mut q = p.clone();
        q.seed = p
            .seed
            .wrapping_add((k as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15));
        let r = run_population(&q)?;
        let (a, l) = (req.area as usize, req.locus as usize);
        let v = match req.measure.as_str() {
            "freq" => r
                .freq
                .last()
                .and_then(|g| g.get(a))
                .and_then(|f| f.get(l))
                .copied(),
            "fitness" => r.mean_fitness.last().and_then(|f| f.get(a)).copied(),
            "diversity" => r.diversity.last().copied(),
            _ => return Err("measure must be freq, fitness or diversity".into()),
        }
        .ok_or("area or gene number is out of range")?;
        values.push(v);
    }
    let s = stats::summarise(&values);
    Ok(GroupStats {
        n: s.n,
        mean: s.mean,
        sd: s.sd,
        ci_low: s.ci_low,
        ci_high: s.ci_high,
        values,
    })
}

pub fn experiment(req: &ExperimentRequest) -> Result<ExperimentResult, String> {
    if !(2..=200).contains(&req.replicates) {
        return Err("replicates must be 2 to 200".into());
    }
    let control = group(&req.control, req.replicates, req)?;
    let treatment = group(&req.treatment, req.replicates, req)?;
    let w =
        stats::welch(&control.values, &treatment.values).ok_or("need at least 2 runs per group")?;
    let verdict = if w.p < 0.05 {
        format!("The groups differ (p = {:.3}). With this many runs the difference is unlikely to be chance alone.", w.p)
    } else {
        format!(
            "No clear difference (p = {:.3}). It could be chance; try more runs.",
            w.p
        )
    };
    Ok(ExperimentResult {
        measure: req.measure.clone(),
        difference: w.diff,
        t: w.t,
        df: w.df,
        p: w.p,
        verdict,
        note: "Teaching model (RoughEstimate). A small p-value shows the settings matter in this simulation, not that they matter in nature.",
        control,
        treatment,
    })
}

#[derive(Serialize)]
pub struct TreeResult {
    pub names: Vec<String>,
    pub distances: Vec<Vec<f64>>,
    pub newick: String,
    pub tree: genome_core::align::TreeNode,
}

/// Distance matrix (1 - identity of a global alignment) and a UPGMA tree for 2 to 20 sequences.
pub fn tree(names: &[String], seqs: &[String]) -> Result<TreeResult, String> {
    if names.len() != seqs.len() || !(2..=20).contains(&names.len()) {
        return Err("give 2 to 20 names with one sequence each".into());
    }
    let distances = genome_core::align::distance_matrix(seqs)?;
    let t = genome_core::align::upgma(names, &distances)?;
    Ok(TreeResult {
        names: names.to_vec(),
        distances,
        newick: genome_core::align::newick(&t),
        tree: t,
    })
}

#[derive(Serialize)]
pub struct GelResult {
    pub total: usize,
    pub cuts: Vec<usize>,
    pub fragments: Vec<usize>,
    pub ladder: genome_core::gel::Lane,
    pub lane: genome_core::gel::Lane,
}

pub fn gel_digest(seq: &str, enzymes: &[String]) -> Result<GelResult, String> {
    let fragments = genome_core::gel::digest(seq, enzymes)?;
    Ok(GelResult {
        total: seq.bytes().filter(|b| !b.is_ascii_whitespace()).count(),
        cuts: genome_core::gel::cuts(seq, enzymes)?,
        lane: genome_core::gel::lane("Digest", &fragments),
        ladder: genome_core::gel::ladder(),
        fragments,
    })
}

#[derive(Serialize)]
pub struct GelCaseResult {
    pub case: genome_core::gel::Case,
    pub ladder: genome_core::gel::Lane,
    /// Lane for the first locus: the scene sample and each suspect.
    pub lanes: Vec<genome_core::gel::Lane>,
}

pub fn gel_case(seed: u64) -> GelCaseResult {
    let case = genome_core::gel::case(seed);
    let mut lanes = vec![];
    let mut add = |p: &genome_core::gel::Profile| {
        let l: Vec<usize> = p
            .loci
            .iter()
            .flat_map(|(_, a, b)| {
                [
                    genome_core::gel::str_length(*a),
                    genome_core::gel::str_length(*b),
                ]
            })
            .collect();
        lanes.push(genome_core::gel::lane_linear(&p.name, &l, 90.0, 210.0));
    };
    add(&case.scene);
    for s in &case.suspects {
        add(s);
    }
    GelCaseResult {
        ladder: genome_core::gel::ladder(),
        lanes,
        case,
    }
}

const AA_NAMES: &[(char, &str, &str)] = &[
    ('A', "Ala", "alanine"),
    ('R', "Arg", "arginine"),
    ('N', "Asn", "asparagine"),
    ('D', "Asp", "aspartic acid"),
    ('C', "Cys", "cysteine"),
    ('Q', "Gln", "glutamine"),
    ('E', "Glu", "glutamic acid"),
    ('G', "Gly", "glycine"),
    ('H', "His", "histidine"),
    ('I', "Ile", "isoleucine"),
    ('L', "Leu", "leucine"),
    ('K', "Lys", "lysine"),
    ('M', "Met", "methionine"),
    ('F', "Phe", "phenylalanine"),
    ('P', "Pro", "proline"),
    ('S', "Ser", "serine"),
    ('T', "Thr", "threonine"),
    ('W', "Trp", "tryptophan"),
    ('Y', "Tyr", "tyrosine"),
    ('V', "Val", "valine"),
    ('*', "Stop", "stop"),
];

#[derive(Serialize)]
pub struct CodonRow {
    pub dna: String,
    pub mrna: String,
    pub letter: char,
    pub short: &'static str,
    pub name: &'static str,
}

#[derive(Serialize)]
pub struct DogmaResult {
    /// The other DNA strand (the template), written under the coding strand, base for base.
    pub template: String,
    pub mrna: String,
    pub codons: Vec<CodonRow>,
    pub protein: String,
}

/// DNA coding strand to template strand, mRNA, codons and protein (EGCSE 2.1, IGCSE, IB D1.2).
pub fn central_dogma(dna: &str) -> Result<DogmaResult, String> {
    let d: String = dna
        .split_whitespace()
        .collect::<String>()
        .to_ascii_uppercase();
    if d.len() < 3 || d.len() > 3000 || !d.bytes().all(|b| b"ACGT".contains(&b)) {
        return Err("DNA must be 3 to 3000 letters of A, C, G, T".into());
    }
    let template: String = d
        .chars()
        .map(|c| match c {
            'A' => 'T',
            'T' => 'A',
            'C' => 'G',
            _ => 'C',
        })
        .collect();
    let mrna = d.replace('T', "U");
    let protein = genome_core::translate(d.as_bytes());
    let mut codons = Vec::new();
    for (i, aa) in protein.chars().enumerate() {
        let (short, name) = AA_NAMES
            .iter()
            .find(|(l, _, _)| *l == aa)
            .map(|(_, s, n)| (*s, *n))
            .unwrap_or(("?", "unknown"));
        codons.push(CodonRow {
            dna: d[i * 3..i * 3 + 3].to_string(),
            mrna: mrna[i * 3..i * 3 + 3].to_string(),
            letter: aa,
            short,
            name,
        });
    }
    Ok(DogmaResult {
        template,
        mrna,
        codons,
        protein,
    })
}
