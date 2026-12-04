#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use genome_core::{classify_substitution, translate, EditedSequence, Effect};
use serde::Serialize;

#[derive(Serialize)]
struct Result {
    protein_before: String,
    protein_after: String,
    /// Synonymous, Missense, Nonsense, StopLoss or Invalid.
    kind: &'static str,
    from: Option<char>,
    to: Option<char>,
    /// 1-based protein residue affected, if the change alters one.
    residue: Option<usize>,
}

#[derive(Serialize)]
struct Structure {
    gene: Option<String>,
    description: Option<String>,
    organism: Option<String>,
    mean_plddt: f64,
    sequence_matches: bool,
    residues: Vec<(u32, f32)>,
    pdb: String,
    credit: &'static str,
}

/// Phase 0 demo command: change one letter of a coding sequence and describe the effect.
#[tauri::command]
fn mutate_one(cds: String, pos: usize, base: String) -> std::result::Result<Result, String> {
    let b = base.bytes().next().ok_or("choose a base")?;
    let mut seq = EditedSequence::new(&cds.to_uppercase()).map_err(|e| e.to_string())?;
    let before = seq.materialize();
    let effect = classify_substitution(&before, pos, b);
    seq.apply(genome_core::Edit::Substitute { pos, base: b })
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
    Ok(Result {
        protein_before: translate(&before),
        protein_after: translate(&seq.materialize()),
        kind,
        from,
        to,
        residue,
    })
}

/// Fetch the AlphaFold prediction for a UniProt accession and return per-residue confidence.
#[tauri::command]
async fn structure(accession: String, protein: String) -> std::result::Result<Structure, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let p = genome_data::fetch_prediction(accession.trim()).map_err(|e| e.to_string())?;
        let pdb = genome_data::fetch_pdb(&p.pdb_url).map_err(|e| e.to_string())?;
        Ok(Structure {
            sequence_matches: genome_data::sequence_matches(&protein, &p),
            gene: p.gene,
            description: p.description,
            organism: p.organism,
            mean_plddt: p.mean_plddt,
            residues: genome_data::parse_plddt(&pdb),
            pdb,
            credit:
                "AlphaFold Protein Structure Database (EMBL-EBI and Google DeepMind), CC BY 4.0",
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[derive(Serialize)]
struct GeneInfo {
    symbol: String,
    name: String,
    uniprot: String,
    chromosome: String,
    cds: String,
    protein: String,
}

/// Bundled real genes (Ensembl GRCh38 coding sequences checked against UniProt).
#[tauri::command]
fn list_genes() -> Vec<GeneInfo> {
    genome_data::genes()
        .into_iter()
        .map(|g| GeneInfo {
            symbol: g.symbol,
            name: g.name,
            uniprot: g.uniprot,
            chromosome: g.chromosome,
            cds: g.cds,
            protein: g.protein,
        })
        .collect()
}

#[derive(Serialize)]
struct FactorInfo {
    id: &'static str,
    name: &'static str,
    summary: &'static str,
    evidence: String,
}

#[tauri::command]
fn list_factors() -> Vec<FactorInfo> {
    genome_core::factors::all()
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
struct FactorRun {
    changes: usize,
    length_before: usize,
    length_after: usize,
    protein_before: String,
    protein_after: String,
    /// First amino acid (1-based) that differs, if any.
    first_protein_difference: Option<usize>,
    evidence: String,
}

/// Apply one factor card to a coding sequence and compare the proteins.
#[tauri::command]
fn run_factor(
    cds: String,
    factor: String,
    rate: f64,
    seed: u64,
) -> std::result::Result<FactorRun, String> {
    if !(0.0..=1.0).contains(&rate) {
        return Err("rate must be between 0 and 1".into());
    }
    let card = genome_core::factors::all()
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

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            mutate_one,
            structure,
            list_genes,
            list_factors,
            run_factor
        ])
        .run(tauri::generate_context!())
        .expect("error while running Genome Lab");
}
